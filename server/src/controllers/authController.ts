import createError from "http-errors";
import { prisma } from "../prisma/prisma";
import { hashPassword, signJwt } from "../utils/crypto";
import crypto from "node:crypto";
import bcrypt from "bcrypt";

// REGISTER
export async function register(req: any, res: any, next: any) {
  try {
    const { name, email, password } = req.body;
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: "USER" },
    });

    const token = signJwt({ id: user.id, role: user.role, email: user.email });

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e: any) {
    if (e.code === "P2002") return next(createError(409, "Email already in use"));
    next(e);
  }
}

// LOGIN
export async function login(req: any, res: any, next: any) {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw createError(401, "Invalid credentials");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw createError(401, "Invalid credentials");

    const token = signJwt({ id: user.id, role: user.role, email: user.email });

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
}

// CURRENT USER
export async function me(req: any, res: any) {
  res.json({
    id: req.user.id,
    email: req.user.email,
    role: req.user.role,
  });
}

// REQUEST PASSWORD RESET
export async function requestReset(req: any, res: any, next: any) {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.json({ ok: true }); // tyst

    const token = crypto.randomBytes(24).toString("hex");
    const expires = new Date(Date.now() + 1000 * 60 * 30); // 30 min

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExpires: expires },
    });

    res.json({ resetToken: token, expiresAt: expires }); // (skicka i epost i riktig app)
  } catch (e) {
    next(e);
  }
}

// RESET PASSWORD
export async function resetPassword(req: any, res: any, next: any) {
  try {
    const { token, newPassword } = req.body;

    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExpires: { gt: new Date() } },
    });
    if (!user) throw createError(400, "Invalid or expired token");

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpires: null },
    });

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
