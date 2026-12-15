import { Router } from "express";
import type { PoolClient } from "pg";
import { z } from "zod";
import { pool } from "../lib/db";
import { authenticate, allow } from "../middleware/auth";

const r = Router();

const createSchema = z.object({
  providerId: z.string().uuid(),
  categoryId: z.string().uuid(),
  serviceId: z.string().uuid().optional(),
  serviceTitle: z.string().trim().min(2).max(140),
  scheduledAt: z.string().datetime(),
  address: z.string().trim().min(5).max(300),
  phone: z.string().trim().min(7).max(25),
  notes: z.string().max(2000).optional(),
  // Kept for compatibility with the current mobile form. Server never trusts this price.
  priceEtb: z.number().nonnegative().max(10000000).optional(),
});
const updateStatus = z.object({
  status: z.enum(["accepted","in_progress","completed","rejected","cancelled"]),
});
const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

r.post("/", authenticate, allow("customer"), async (req,res,next) => {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    const v = createSchema.parse(req.body);
    const scheduled = new Date(v.scheduledAt);
    if (!Number.isFinite(scheduled.getTime()) || scheduled.getTime() <= Date.now()) {
      return res.status(400).json({ error: "Choose a booking time in the future" });
    }
    await client.query("BEGIN");

    const provider = await client.query(
      `SELECT id,user_id FROM provider_profiles
       WHERE id=$1 AND approval_status='approved' FOR UPDATE`, [v.providerId]);
    if (!provider.rowCount) {
      await client.query("ROLLBACK");
      return res.status(400).json({error:"Provider is not approved or is unavailable"});
    }

    const service = await client.query(
      `SELECT id,category_id,title,price_etb,estimated_minutes
       FROM provider_services
       WHERE provider_id=$1 AND active=true AND category_id=$2
         AND ($3::uuid IS NULL OR id=$3)
         AND lower(title)=lower($4)
       LIMIT 1 FOR SHARE`,
      [v.providerId,v.categoryId,v.serviceId || null,v.serviceTitle]);
    if (!service.rowCount) {
      await client.query("ROLLBACK");
      return res.status(400).json({error:"This service is no longer available. Refresh the provider profile and choose an active service."});
    }

    const availability = await client.query(
      `SELECT COUNT(*)::int AS configured,
        COUNT(*) FILTER (
          WHERE weekday=EXTRACT(DOW FROM ($2::timestamptz AT TIME ZONE 'Africa/Addis_Ababa'))::int
            AND is_available=true
            AND ( $2::timestamptz AT TIME ZONE 'Africa/Addis_Ababa' )::time >= start_time
            AND ( $2::timestamptz AT TIME ZONE 'Africa/Addis_Ababa' )::time < end_time
        )::int AS matching
       FROM provider_availability WHERE provider_id=$1`,
      [v.providerId,v.scheduledAt]);
    if (availability.rows[0].configured > 0 && availability.rows[0].matching === 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({error:"The provider is not available at the selected date and time"});
    }

    const conflict = await client.query(
      `SELECT b.id FROM bookings b
       LEFT JOIN provider_services old_service ON old_service.id=b.service_id
       WHERE b.provider_id=$1 AND b.status IN ('pending','accepted','in_progress')
         AND tstzrange(b.scheduled_at,
               b.scheduled_at + make_interval(mins => COALESCE(old_service.estimated_minutes,60)), '[)')
             && tstzrange($2::timestamptz,
               $2::timestamptz + make_interval(mins => COALESCE($3::int,60)), '[)')
       LIMIT 1 FOR UPDATE OF b`,
      [v.providerId,v.scheduledAt,service.rows[0].estimated_minutes || 60]);
    if (conflict.rowCount) {
      await client.query("ROLLBACK");
      return res.status(409).json({error:"The provider already has a booking during this time. Choose another time."});
    }

    const result = await client.query(
      `INSERT INTO bookings
       (customer_id,provider_id,category_id,service_id,service_title,scheduled_at,address,phone,notes,price_etb,payment_method,payment_status,status)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'cash','unpaid','pending') RETURNING *`,
      [req.user!.id,v.providerId,v.categoryId,service.rows[0].id,service.rows[0].title,
       v.scheduledAt,v.address,v.phone,v.notes || null,service.rows[0].price_etb]);
    const booking = result.rows[0];

    await client.query(
      "INSERT INTO booking_status_history(booking_id,changed_by,status) VALUES($1,$2,'pending')",
      [booking.id,req.user!.id]);
    await client.query(
      "INSERT INTO notifications(user_id,title,body) VALUES($1,$2,$3)",
      [provider.rows[0].user_id,"New booking request",`New request for ${booking.service_title}. Review it in your bookings.`]);
    await client.query("COMMIT");
    return res.status(201).json({booking});
  } catch(e) {
    if (client) await client.query("ROLLBACK").catch(() => undefined);
    return next(e);
  } finally { client?.release(); }
});

r.get("/mine", authenticate, allow("customer","provider"), async (req,res,next) => {
  try {
    const provider = req.user!.role === "provider";
    const q = await pool.query(
      `SELECT b.*,p.business_name,p.location,u.full_name AS customer_name,
              pu.full_name AS provider_name,
              EXISTS(SELECT 1 FROM reviews rv WHERE rv.booking_id=b.id) AS has_review
       FROM bookings b
       JOIN provider_profiles p ON p.id=b.provider_id
       JOIN users u ON u.id=b.customer_id
       JOIN users pu ON pu.id=p.user_id
       WHERE ${provider ? "p.user_id=$1" : "b.customer_id=$1"}
       ORDER BY b.created_at DESC`, [req.user!.id]);
    return res.json({bookings:q.rows});
  } catch(e) { return next(e); }
});

r.patch("/:id/status", authenticate, allow("customer","provider","admin"), async (req,res,next) => {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    const id = z.string().uuid().parse(req.params.id);
    const {status} = updateStatus.parse(req.body);
    await client.query("BEGIN");
    const q = await client.query(
      `SELECT b.*,p.user_id AS provider_user_id
       FROM bookings b JOIN provider_profiles p ON p.id=b.provider_id
       WHERE b.id=$1 AND ($2='admin' OR b.customer_id=$3 OR p.user_id=$3)
       FOR UPDATE OF b`, [id,req.user!.role,req.user!.id]);
    if (!q.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({error:"Booking not found or access denied"});
    }
    const booking=q.rows[0];
    const role=req.user!.role;
    if (role==="customer" && status!=="cancelled") {
      await client.query("ROLLBACK");
      return res.status(403).json({error:"Customers can only cancel their own bookings"});
    }
    if (role==="provider" && !["accepted","in_progress","completed","rejected"].includes(status)) {
      await client.query("ROLLBACK");
      return res.status(403).json({error:"Invalid provider action"});
    }
    const transitions:Record<string,string[]> = {
      pending:["accepted","rejected","cancelled"],
      accepted:["in_progress","cancelled"],
      in_progress:["completed"],
      completed:[], rejected:[], cancelled:[]
    };
    if (!transitions[booking.status]?.includes(status)) {
      await client.query("ROLLBACK");
      return res.status(409).json({error:`Cannot change booking from ${booking.status} to ${status}`});
    }
    const updated=await client.query(
      "UPDATE bookings SET status=$1,updated_at=NOW() WHERE id=$2 RETURNING *",[status,id]);
    await client.query(
      "INSERT INTO booking_status_history(booking_id,changed_by,status) VALUES($1,$2,$3)",
      [id,req.user!.id,status]);
    const recipient=role==="customer" ? booking.provider_user_id : booking.customer_id;
    const messages:Record<string,{title:string;body:string}> = {
      accepted:{title:"Booking accepted",body:`Your ${booking.service_title} booking was accepted.`},
      rejected:{title:"Booking rejected",body:`Your ${booking.service_title} booking was rejected.`},
      in_progress:{title:"Job started",body:`Your ${booking.service_title} job has started.`},
      completed:{title:"Job completed",body:`Your ${booking.service_title} job has been completed. You can now leave a review.`},
      cancelled:{title:"Booking cancelled",body:`The ${booking.service_title} booking was cancelled.`}
    };
    const message=messages[status];
    if(message) await client.query(
      "INSERT INTO notifications(user_id,title,body) VALUES($1,$2,$3)",
      [recipient,message.title,message.body]);
    await client.query("COMMIT");
    return res.json({message:"Booking status updated",booking:updated.rows[0]});
  } catch(e) {
    if (client) await client.query("ROLLBACK").catch(() => undefined);
    return next(e);
  } finally { client?.release(); }
});

// One review per completed booking; only the customer who booked can submit it.
r.post("/:id/review", authenticate, allow("customer"), async (req,res,next) => {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    const id=z.string().uuid().parse(req.params.id);
    const v=reviewSchema.parse(req.body);
    await client.query("BEGIN");
    const q=await client.query(
      `SELECT id,provider_id,service_title,status FROM bookings
       WHERE id=$1 AND customer_id=$2 FOR UPDATE`,[id,req.user!.id]);
    if(!q.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({error:"Booking not found"});
    }
    if(q.rows[0].status!=="completed") {
      await client.query("ROLLBACK");
      return res.status(409).json({error:"You can review a booking only after it is completed"});
    }
    const review=await client.query(
      `INSERT INTO reviews(booking_id,customer_id,provider_id,rating,comment)
       VALUES($1,$2,$3,$4,$5) RETURNING *`,
      [id,req.user!.id,q.rows[0].provider_id,v.rating,v.comment || null]);
    await client.query(
      `UPDATE provider_profiles SET
       average_rating=(SELECT ROUND(AVG(rating)::numeric,2) FROM reviews WHERE provider_id=$1),
       review_count=(SELECT COUNT(*)::int FROM reviews WHERE provider_id=$1),
       updated_at=NOW() WHERE id=$1`,[q.rows[0].provider_id]);
    await client.query(
      `INSERT INTO notifications(user_id,title,body)
       SELECT user_id,'New customer review',$2 FROM provider_profiles WHERE id=$1`,
      [q.rows[0].provider_id,`A customer left a ${v.rating}-star review for ${q.rows[0].service_title}.`]);
    await client.query("COMMIT");
    return res.status(201).json({review:review.rows[0]});
  } catch(e) {
    if (client) await client.query("ROLLBACK").catch(() => undefined);
    return next(e);
  } finally { client?.release(); }
});

// Record cash received only after the job is completed. Online collection requires a gateway.
r.patch("/:id/payment", authenticate, allow("provider","admin"), async (req,res,next) => {
  try {
    const id=z.string().uuid().parse(req.params.id);
    const q=await pool.query(
      `UPDATE bookings b SET payment_status='paid',paid_at=COALESCE(paid_at,NOW()),updated_at=NOW()
       FROM provider_profiles p
       WHERE b.id=$1 AND b.provider_id=p.id AND b.status='completed'
         AND b.payment_method='cash'
         AND ($2='admin' OR p.user_id=$3)
       RETURNING b.*`,[id,req.user!.role,req.user!.id]);
    if(!q.rowCount) return res.status(409).json({error:"Only the assigned provider or an admin can record cash payment for a completed booking"});
    return res.json({booking:q.rows[0]});
  } catch(e) { return next(e); }
});

export default r;
