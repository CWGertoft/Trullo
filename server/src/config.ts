import "dotenv/config";
import type { SignOptions } from "jsonwebtoken";

function parseExpiresIn(v?: string): SignOptions["expiresIn"] {
  if (!v) return "1d";
  const n = Number(v);
  return Number.isFinite(n) ? n : (v as SignOptions["expiresIn"]);
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret",
  jwtExpiresIn: parseExpiresIn(process.env.JWT_EXPIRES_IN),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 10),
} as const; // read only
