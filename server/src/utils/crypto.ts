import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../config";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, config.bcryptRounds);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signJwt(payload: object) {
  const opts: SignOptions = { expiresIn: config.jwtExpiresIn };
  return jwt.sign(payload, config.jwtSecret, opts);
}

export function verifyJwt<T = any>(token: string): T {
  return jwt.verify(token, config.jwtSecret) as T;
}
