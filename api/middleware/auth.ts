import type { Request, Response, NextFunction } from "express";
import { db, type TokenRecord } from "../lib/db.js";
import type { UserRole } from "../../shared/types";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

function generateToken(): string {
  return `tok_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

export function createToken(userId: string): string {
  const tokens = db.getTokens();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const token = generateToken();
  const newTokenRecord: TokenRecord = {
    token,
    userId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  tokens.push(newTokenRecord);
  db.setTokens(tokens);

  return token;
}

export function invalidateToken(token: string): void {
  const tokens = db.getTokens();
  const filtered = tokens.filter((t) => t.token !== token);
  db.setTokens(filtered);
}

export function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers["authorization"];
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.substring(7)
      : null;

  if (!token) {
    res.status(401).json({ error: "未登录或登录已过期" });
    return;
  }

  const tokens = db.getTokens();
  const now = new Date();
  const tokenRecord = tokens.find(
    (t) => t.token === token && new Date(t.expiresAt) > now,
  );

  if (!tokenRecord) {
    res.status(401).json({ error: "未登录或登录已过期" });
    return;
  }

  const users = db.getUsers();
  const user = users.find((u) => u.id === tokenRecord.userId);

  if (!user) {
    res.status(401).json({ error: "用户不存在" });
    return;
  }

  req.userId = tokenRecord.userId;
  req.userRole = user.role;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole as UserRole)) {
      res.status(403).json({ error: "权限不足" });
      return;
    }
    next();
  };
}
