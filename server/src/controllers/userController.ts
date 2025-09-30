import createError from "http-errors";
import { prisma } from "../prisma/prisma";
import { hashPassword } from "../utils/crypto";

export async function listUsers(_req: any, res: any) {
const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });
res.json(users);
}

export async function getUser(req: any, res: any, next: any) {
try {
const { id } = req.params;
const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, createdAt: true } });
if (!user) throw createError(404, "User not found");
res.json(user);
} catch (e) { next(e); }
}

export async function createUser(req: any, res: any, next: any) {
try {
const { name, email, password, role } = req.body;
const passwordHash = await hashPassword(password);
const user = await prisma.user.create({ data: { name, email, passwordHash, role } });
res.status(201).json({ id: user.id, name, email, role: user.role });
} catch (e: any) {
if (e.code === "P2002") return next(createError(409, "Email already in use"));
next(e);
}
}

export async function updateUser(req: any, res: any, next: any) {
try {
const { id } = req.params;
const data: any = {};
if (req.body.name) data.name = req.body.name;
if (req.body.email) data.email = req.body.email;
if (req.body.role) data.role = req.body.role;
if (req.body.password) data.passwordHash = await hashPassword(req.body.password);
const user = await prisma.user.update({ where: { id }, data, select: { id: true, name: true, email: true, role: true } });
res.json(user);
} catch (e: any) {
if (e.code === "P2025") return next(createError(404, "User not found"));
if (e.code === "P2002") return next(createError(409, "Email already in use"));
next(e);
}
}

export async function deleteUser(req: any, res: any, next: any) {
try {
const { id } = req.params;
await prisma.user.delete({ where: { id } });
res.status(204).send();
} catch (e: any) {
if (e.code === "P2025") return next(createError(404, "User not found"));
next(e);
}
}

export async function listUserOptions(_req: any, res: any, next: any) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });
    res.json(users);
  } catch (e) {
    next(e);
  }
}