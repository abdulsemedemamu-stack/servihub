import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function notFound(_req: Request, res: Response) {
  return res.status(404).json({ error: "Route not found" });
}

export function errors(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    });
  }
  const candidate = err as { code?: string; type?: string; message?: string };
  if (candidate?.type === "entity.parse.failed") return res.status(400).json({error:"Request body contains invalid JSON"});
  if (candidate?.message?.includes("CORS policy")) return res.status(403).json({error:"Origin is not allowed"});
  if (candidate?.code === "23505") return res.status(409).json({ error: "A record with these details already exists" });
  if (candidate?.code === "23503") return res.status(400).json({ error: "A referenced record does not exist" });
  if (candidate?.code === "23514") return res.status(400).json({ error: "A supplied value violates a data rule" });
  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
}
