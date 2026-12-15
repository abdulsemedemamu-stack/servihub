import { Router } from "express";
import type { PoolClient } from "pg";
import { z } from "zod";
import { pool } from "../lib/db";
import { authenticate, allow } from "../middleware/auth";

const r = Router();

const profileSchema = z.object({
  businessName: z.string().trim().min(2).max(140),
  phone: z.string().trim().min(7).max(25),
  location: z.string().trim().min(2).max(180),
  categoryId: z.string().uuid(),
  experienceYears: z.number().int().min(0).max(80),
  description: z.string().trim().max(2000).optional(),
});

const serviceSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(2000).optional().default(""),
  priceEtb: z.number().positive().max(10000000),
  estimatedMinutes: z.number().int().min(5).max(1440).optional().nullable(),
  active: z.boolean().optional().default(true),
});

const availabilitySchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/),
  endTime: z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/),
  isAvailable: z.boolean(),
}).refine((v) => v.endTime > v.startTime, { message: "End time must be after start time" });

async function getOwnProvider(userId: string) {
  const result = await pool.query(`SELECT p.*, c.name AS category_name FROM provider_profiles p LEFT JOIN service_categories c ON c.id=p.category_id WHERE p.user_id=$1`, [userId]);
  return result.rows[0] || null;
}

r.post("/application", authenticate, allow("provider"), async (req, res, next) => {
  try {
    const v = profileSchema.parse(req.body);
    const category = await pool.query("SELECT id FROM service_categories WHERE id=$1 AND active=true", [v.categoryId]);
    if (!category.rowCount) return res.status(400).json({ error: "Select an active service category" });

    const result = await pool.query(
      `INSERT INTO provider_profiles
       (user_id,business_name,phone,location,category_id,experience_years,description,approval_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'pending')
       ON CONFLICT(user_id) DO UPDATE SET
         business_name=EXCLUDED.business_name, phone=EXCLUDED.phone,
         location=EXCLUDED.location, category_id=EXCLUDED.category_id,
         experience_years=EXCLUDED.experience_years, description=EXCLUDED.description,
         approval_status=CASE WHEN provider_profiles.approval_status='approved'
                              THEN provider_profiles.approval_status ELSE 'pending' END,
         updated_at=NOW()
       RETURNING *`,
      [req.user!.id,v.businessName,v.phone,v.location,v.categoryId,v.experienceYears,v.description || null],
    );
    return res.status(201).json({ provider: result.rows[0] });
  } catch (e) { return next(e); }
});

r.get("/me", authenticate, allow("provider"), async (req,res,next) => {
  try {
    return res.json({ provider: await getOwnProvider(req.user!.id) });
  } catch(e) { return next(e); }
});

r.get("/me/bookings", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const q = await pool.query(
      `SELECT b.*, u.full_name AS customer_name, u.email AS customer_email
       FROM bookings b JOIN provider_profiles p ON p.id=b.provider_id
       JOIN users u ON u.id=b.customer_id
       WHERE p.user_id=$1 ORDER BY b.scheduled_at DESC`,
      [req.user!.id],
    );
    return res.json({ bookings: q.rows });
  } catch(e) { return next(e); }
});

// Provider's services. Only the owner can create/update/delete.
r.get("/me/services", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Complete your provider application first" });
    const q = await pool.query(
      `SELECT s.*, c.name AS category_name FROM provider_services s
       JOIN service_categories c ON c.id=s.category_id
       WHERE s.provider_id=$1 ORDER BY s.created_at DESC`, [provider.id]);
    return res.json({ services: q.rows });
  } catch(e) { return next(e); }
});

r.post("/me/services", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const v = serviceSchema.parse(req.body);
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Complete your provider application first" });
    const category = await pool.query("SELECT id FROM service_categories WHERE id=$1 AND active=true", [v.categoryId]);
    if (!category.rowCount) return res.status(400).json({ error: "Select an active service category" });
    const q = await pool.query(
      `INSERT INTO provider_services(provider_id,category_id,title,description,price_etb,estimated_minutes,active)
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [provider.id,v.categoryId,v.title,v.description,v.priceEtb,v.estimatedMinutes ?? null,v.active]);
    return res.status(201).json({ service: q.rows[0] });
  } catch(e) { return next(e); }
});

r.patch("/me/services/:id", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const v = serviceSchema.partial().parse(req.body);
    if (!Object.keys(v).length) return res.status(400).json({ error: "Provide at least one field to update" });
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Provider profile not found" });
    if (v.categoryId) {
      const category = await pool.query("SELECT id FROM service_categories WHERE id=$1 AND active=true", [v.categoryId]);
      if (!category.rowCount) return res.status(400).json({ error: "Select an active service category" });
    }
    const fields: string[] = [];
    const values: unknown[] = [];
    const map: Record<string,string> = {
      categoryId:"category_id", title:"title", description:"description",
      priceEtb:"price_etb", estimatedMinutes:"estimated_minutes", active:"active",
    };
    for (const [key,value] of Object.entries(v)) {
      values.push(value); fields.push(`${map[key]}=$${values.length}`);
    }
    values.push(id,provider.id);
    const q = await pool.query(
      `UPDATE provider_services SET ${fields.join(", ")}
       WHERE id=$${values.length-1} AND provider_id=$${values.length}
       RETURNING *`, values);
    if (!q.rowCount) return res.status(404).json({ error: "Service not found" });
    return res.json({ service: q.rows[0] });
  } catch(e) { return next(e); }
});

r.delete("/me/services/:id", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Provider profile not found" });
    const q = await pool.query("DELETE FROM provider_services WHERE id=$1 AND provider_id=$2 RETURNING id", [id,provider.id]);
    if (!q.rowCount) return res.status(404).json({ error: "Service not found" });
    return res.json({ message: "Service removed" });
  } catch(e) { return next(e); }
});

// Public active services for an approved provider.
r.get("/:id/services", async (req,res,next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const q = await pool.query(
      `SELECT s.id,s.provider_id,s.category_id,s.title,s.description,s.price_etb,
              s.estimated_minutes,c.name AS category_name
       FROM provider_services s
       JOIN provider_profiles p ON p.id=s.provider_id
       JOIN service_categories c ON c.id=s.category_id
       WHERE s.provider_id=$1 AND s.active=true AND p.approval_status='approved'
       ORDER BY s.title`, [id]);
    return res.json({ services: q.rows });
  } catch(e) { return next(e); }
});

r.get("/:id/reviews", async (req,res,next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const q = await pool.query(
      `SELECT r.id,r.rating,r.comment,r.created_at,u.full_name AS customer_name
       FROM reviews r JOIN users u ON u.id=r.customer_id
       JOIN provider_profiles p ON p.id=r.provider_id
       WHERE r.provider_id=$1 AND p.approval_status='approved'
       ORDER BY r.created_at DESC LIMIT 100`, [id]);
    return res.json({ reviews: q.rows });
  } catch(e) { return next(e); }
});

// Weekly availability. Weekday: Sunday=0 through Saturday=6.
r.get("/me/schedule", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Provider profile not found" });
    const [availability, bookings] = await Promise.all([
      pool.query("SELECT weekday,start_time,end_time,is_available FROM provider_availability WHERE provider_id=$1 ORDER BY weekday",[provider.id]),
      pool.query(
        `SELECT b.id,b.service_title,b.scheduled_at,b.status,b.address,b.price_etb,
                u.full_name AS customer_name
         FROM bookings b JOIN users u ON u.id=b.customer_id
         WHERE b.provider_id=$1 AND b.status IN ('pending','accepted','in_progress')
         AND b.scheduled_at >= NOW() - INTERVAL '1 day'
         ORDER BY b.scheduled_at LIMIT 200`,[provider.id]),
    ]);
    return res.json({ availability: availability.rows, bookings: bookings.rows });
  } catch(e) { return next(e); }
});

r.put("/me/availability", authenticate, allow("provider"), async (req,res,next) => {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    const items = z.array(availabilitySchema).max(7).parse(req.body.availability);
    if (new Set(items.map(x=>x.weekday)).size !== items.length) return res.status(400).json({error:"Each weekday can only appear once"});
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({ error: "Provider profile not found" });
    await client.query("BEGIN");
    await client.query("DELETE FROM provider_availability WHERE provider_id=$1",[provider.id]);
    for (const item of items) {
      await client.query(
        `INSERT INTO provider_availability(provider_id,weekday,start_time,end_time,is_available)
         VALUES($1,$2,$3,$4,$5)`,
        [provider.id,item.weekday,item.startTime,item.endTime,item.isAvailable]);
    }
    await client.query("COMMIT");
    return res.json({ message:"Availability saved", availability:items });
  } catch(e) {
    if (client) await client.query("ROLLBACK").catch(() => undefined);
    return next(e);
  } finally { client?.release(); }
});

r.get("/me/earnings", authenticate, allow("provider"), async (req,res,next) => {
  try {
    const provider = await getOwnProvider(req.user!.id);
    if (!provider) return res.status(404).json({error:"Provider profile not found"});
    const q = await pool.query(
      `SELECT
        COUNT(*) FILTER (WHERE status='completed')::int AS completed_jobs,
        COALESCE(SUM(price_etb) FILTER (WHERE status='completed'),0)::numeric(12,2) AS gross_completed_etb,
        COALESCE(SUM(price_etb) FILTER (WHERE status='completed' AND payment_status='paid'),0)::numeric(12,2) AS paid_etb,
        COALESCE(SUM(price_etb) FILTER (WHERE status='completed' AND payment_status<>'paid'),0)::numeric(12,2) AS unpaid_etb,
        COUNT(*) FILTER (WHERE status IN ('pending','accepted','in_progress'))::int AS active_jobs
       FROM bookings WHERE provider_id=$1`, [provider.id]);
    const recent = await pool.query(
      `SELECT id,service_title,price_etb,status,payment_status,scheduled_at,created_at
       FROM bookings WHERE provider_id=$1 ORDER BY created_at DESC LIMIT 50`, [provider.id]);
    return res.json({ summary:q.rows[0], transactions:recent.rows, currency:"ETB", note:"Amounts are booking totals; no platform fees or online payments are applied." });
  } catch(e) { return next(e); }
});

export default r;
