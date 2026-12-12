import { Router } from "express";
import { z } from "zod";
import { pool } from "../lib/db";
import { authenticate, allow } from "../middleware/auth";

const r = Router();

const create = z.object({
  providerId: z.string().uuid(),
  categoryId: z.string().uuid(),
  serviceTitle: z.string().trim().min(2).max(140),
  scheduledAt: z.string().datetime(),
  address: z.string().trim().min(5).max(300),
  phone: z.string().trim().min(7).max(25),
  notes: z.string().max(2000).optional(),
  priceEtb: z.number().positive().max(10000000),
});

const updateStatus = z.object({
  status: z.enum([
    "accepted",
    "in_progress",
    "completed",
    "rejected",
    "cancelled",
  ]),
});

// CUSTOMER: Create a booking and notify the provider.
r.post("/", authenticate, allow("customer"), async (req, res, next) => {
  const c = await pool.connect();

  try {
    const v = create.parse(req.body);

    await c.query("BEGIN");

    const provider = await c.query(
      `SELECT id, user_id
       FROM provider_profiles
       WHERE id = $1
       AND approval_status = 'approved'
       FOR UPDATE`,
      [v.providerId],
    );

    if (!provider.rowCount) {
      await c.query("ROLLBACK");

      return res.status(400).json({
        error: "Provider is not available",
      });
    }

    const providerUserId = provider.rows[0].user_id;

    const result = await c.query(
      `INSERT INTO bookings (
        customer_id,
        provider_id,
        category_id,
        service_title,
        scheduled_at,
        address,
        phone,
        notes,
        price_etb,
        status
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')
      RETURNING *`,
      [
        req.user!.id,
        v.providerId,
        v.categoryId,
        v.serviceTitle,
        v.scheduledAt,
        v.address,
        v.phone,
        v.notes || null,
        v.priceEtb,
      ],
    );

    const booking = result.rows[0];

    await c.query(
      `INSERT INTO booking_status_history (
        booking_id,
        changed_by,
        status
      )
      VALUES ($1,$2,$3)`,
      [booking.id, req.user!.id, "pending"],
    );

    await c.query(
      `INSERT INTO notifications (user_id, title, body)
       VALUES ($1, $2, $3)`,
      [
        providerUserId,
        "New booking request",
        `You have received a new booking request for ${booking.service_title}. Please review it.`,
      ],
    );

    await c.query("COMMIT");

    return res.status(201).json({ booking });
  } catch (error) {
    await c.query("ROLLBACK");
    return next(error);
  } finally {
    c.release();
  }
});

// CUSTOMER OR PROVIDER: Get their own bookings.
r.get("/mine", authenticate, async (req, res, next) => {
  try {
    const role = req.user!.role;

    if (role !== "customer" && role !== "provider") {
      return res.status(403).json({
        error: "Only customers and providers can view their bookings",
      });
    }

    const ownershipCondition =
      role === "provider" ? "p.user_id = $1" : "b.customer_id = $1";

    const result = await pool.query(
      `SELECT
        b.*,
        p.business_name,
        u.full_name AS customer_name
      FROM bookings b
      JOIN provider_profiles p
        ON p.id = b.provider_id
      JOIN users u
        ON u.id = b.customer_id
      WHERE ${ownershipCondition}
      ORDER BY b.created_at DESC`,
      [req.user!.id],
    );

    return res.json({
      bookings: result.rows,
    });
  } catch (error) {
    return next(error);
  }
});

// CUSTOMER, PROVIDER OR ADMIN: Update booking status and notify the other party.
r.patch(
  "/:id/status",
  authenticate,
  allow("customer", "provider", "admin"),
  async (req, res, next) => {
    const c = await pool.connect();

    try {
      const { status } = updateStatus.parse(req.body);

      await c.query("BEGIN");

      const result = await c.query(
        `SELECT
           b.*,
           p.user_id AS provider_user_id
         FROM bookings b
         JOIN provider_profiles p
           ON p.id = b.provider_id
         WHERE b.id = $1
         AND (
           $2 = 'admin'
           OR b.customer_id = $3
           OR p.user_id = $3
         )
         FOR UPDATE OF b`,
        [req.params.id, req.user!.role, req.user!.id],
      );

      if (!result.rowCount) {
        await c.query("ROLLBACK");

        return res.status(404).json({
          error: "Booking not found or access denied",
        });
      }

      const booking = result.rows[0];
      const role = req.user!.role;

      if (role === "customer" && status !== "cancelled") {
        await c.query("ROLLBACK");

        return res.status(403).json({
          error: "Customers can only cancel their own bookings",
        });
      }

      if (
        role === "provider" &&
        !["accepted", "in_progress", "completed", "rejected"].includes(status)
      ) {
        await c.query("ROLLBACK");

        return res.status(403).json({
          error: "Invalid provider action",
        });
      }

      const transitions: Record<string, string[]> = {
        pending: ["accepted", "rejected", "cancelled"],
        accepted: ["in_progress", "cancelled"],
        in_progress: ["completed"],
        completed: [],
        rejected: [],
        cancelled: [],
      };

      const currentStatus = booking.status;

      if (!transitions[currentStatus]?.includes(status)) {
        await c.query("ROLLBACK");

        return res.status(409).json({
          error: `Cannot change booking from ${currentStatus} to ${status}`,
        });
      }

      const updated = await c.query(
        `UPDATE bookings
         SET status = $1,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [status, req.params.id],
      );

      await c.query(
        `INSERT INTO booking_status_history (
          booking_id,
          changed_by,
          status
        )
        VALUES ($1,$2,$3)`,
        [req.params.id, req.user!.id, status],
      );

      // Notify the other participant in the booking.
      const recipientId =
        role === "customer" ? booking.provider_user_id : booking.customer_id;

      const notificationDetails: Record<
        string,
        { title: string; body: string }
      > = {
        accepted: {
          title: "Booking accepted",
          body: `Your booking for ${booking.service_title} has been accepted.`,
        },
        rejected: {
          title: "Booking rejected",
          body: `Your booking for ${booking.service_title} has been rejected.`,
        },
        in_progress: {
          title: "Job started",
          body: `The provider has started your ${booking.service_title} job.`,
        },
        completed: {
          title: "Job completed",
          body: `Your ${booking.service_title} job has been marked as completed.`,
        },
        cancelled: {
          title: "Booking cancelled",
          body: `The booking for ${booking.service_title} has been cancelled.`,
        },
      };

      const notification = notificationDetails[status];

      if (notification) {
        await c.query(
          `INSERT INTO notifications (user_id, title, body)
           VALUES ($1, $2, $3)`,
          [recipientId, notification.title, notification.body],
        );
      }

      await c.query("COMMIT");

      return res.json({
        message: "Booking status updated successfully",
        booking: updated.rows[0],
      });
    } catch (error) {
      await c.query("ROLLBACK");
      return next(error);
    } finally {
      c.release();
    }
  },
);

export default r;
