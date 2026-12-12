import jwt from 'jsonwebtoken';
export type Role = 'customer' | 'provider' | 'admin';
export type AuthUser = { id: string; role: Role; email: string };
export function signToken(user: AuthUser) { return jwt.sign(user, process.env.JWT_SECRET!, { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }); }
