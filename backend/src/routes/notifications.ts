import { Router } from "express";
import { z } from "zod";
import { pool } from "../lib/db";
import { authenticate, allow } from "../middleware/auth";

const r = Router();

// Get notifications for the signed-in user.
r.get(
  "/",
  authenticate,
  allow("customer", "provider"),
  async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT id, title, body, read_at, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
        [req.user!.id],
      );

      return res.json({ notifications: result.rows });
    } catch (error) {
      return next(error);
    }
  },
);

// Mark one notification as read.
r.patch(
  "/:id/read",
  authenticate,
  allow("customer", "provider"),
  async (req, res, next) => {
    try {
      const id = z.string().uuid().parse(req.params.id);

      const result = await pool.query(
        `UPDATE notifications
       SET read_at = COALESCE(read_at, NOW())
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, body, read_at, created_at`,
        [id, req.user!.id],
      );

      if (!result.rowCount) {
        return res.status(404).json({ error: "Notification not found" });
      }

      return res.json({ notification: result.rows[0] });
    } catch (error) {
      return next(error);
    }
  },
);

// Mark all notifications as read.
r.patch(
  "/read-all",
  authenticate,
  allow("customer", "provider"),
  async (req, res, next) => {
    try {
      const result = await pool.query(
        `UPDATE notifications
       SET read_at = NOW()
       WHERE user_id = $1 AND read_at IS NULL
       RETURNING id`,
        [req.user!.id],
      );

      return res.json({
        message: "All notifications marked as read",
        updatedCount: result.rowCount,
      });
    } catch (error) {
      return next(error);
    }
  },
);

export default r;
