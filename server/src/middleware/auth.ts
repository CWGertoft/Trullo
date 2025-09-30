import { NextFunction, Request, Response } from "express";
import createError from "http-errors";
import { verifyJwt } from "../utils/crypto";

export interface AuthUser {
  id: string;
  role: "USER" | "ADMIN";
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(createError(401, "Missing token"));

  try {
    const token = header.slice(7);
    const payload = verifyJwt<AuthUser>(token);
    req.user = payload;
    next();
  } catch {
    next(createError(401, "Invalid token"));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== "ADMIN") return next(createError(403, "Admin only"));
  next();
}

export function requireSelfOrAdmin(req: Request, _res: Response, next: NextFunction) {
  const { id } = req.params;
  if (req.user?.role === "ADMIN" || req.user?.id === id) return next();
  next(createError(403, "Forbidden"));
}
