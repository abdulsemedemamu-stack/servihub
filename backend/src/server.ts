import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import auth from "./routes/auth";
import catalog from "./routes/catalog";
import providers from "./routes/providers";
import bookings from "./routes/bookings";
import admin from "./routes/admin";
import notifications from "./routes/notifications";

import { notFound, errors } from "./middleware/errors";

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error("DATABASE_URL and JWT_SECRET are required");
}

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || true,
  }),
);

app.use(express.json({ limit: "1mb" }));

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
  }),
  auth,
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", catalog);
app.use("/api/providers", providers);
app.use("/api/bookings", bookings);
app.use("/api/notifications", notifications);
app.use("/api/admin", admin);

app.use(notFound);
app.use(errors);

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`ServiHub API listening on ${port}`);
});
