import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { pool } from "./lib/db";

import auth from "./routes/auth";
import catalog from "./routes/catalog";
import providers from "./routes/providers";
import bookings from "./routes/bookings";
import admin from "./routes/admin";
import notifications from "./routes/notifications";
import { notFound, errors } from "./middleware/errors";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set and contain at least 32 characters");
}

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",").map((value) => value.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // Native mobile requests do not send an Origin header.
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== "production" && (origin.startsWith("http://localhost:") || origin.startsWith("https://localhost:") || origin.startsWith("http://127.0.0.1:") || origin.startsWith("https://127.0.0.1:"))) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by ServiHub CORS policy"));
  },
}));
app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false });
app.use("/api/auth", authLimiter, auth);

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }
});

// Mount provider-owned routes first so /providers/me is not mistaken for the
// public /providers/:id catalog route. Unmatched public provider URLs fall through.
app.use("/api/providers", providers);
app.use("/api", catalog);
app.use("/api/bookings", bookings);
app.use("/api/notifications", notifications);
app.use("/api/admin", admin);
app.use(notFound);
app.use(errors);

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`ServiHub API listening on ${port}`));

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
