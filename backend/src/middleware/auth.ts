import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthUser, Role } from "../lib/auth";
import { pool } from "../lib/db";

declare global { namespace Express { interface Request { user?: AuthUser } } }

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\\s+/i, "");
  if (!token) return res.status(401).json({ error: "Authentication required" });
  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
    if (!claims.id || !claims.role || !claims.email) return res.status(401).json({error:"Invalid token"});
    const result = await pool.query("SELECT id,email,role,active FROM users WHERE id=$1",[claims.id]);
    const current = result.rows[0];
    if (!current || !current.active || current.role !== claims.role) {
      return res.status(401).json({error:"Your account is inactive or your session is no longer valid"});
    }
    req.user = {id:current.id,email:current.email,role:current.role};
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function allow(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) =>
    req.user && roles.includes(req.user.role)
      ? next()
      : res.status(403).json({ error: "You do not have permission to perform this action" });
}
