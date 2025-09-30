import { Request, Response, NextFunction } from "express";
import createError from "http-errors";
import { prisma } from "../prisma/prisma";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: "USER" | "ADMIN"; email: string };
    }
  }
}

// API (frontend) → Prisma(DB)
const toPrismaStatus: Record<"to-do" | "in progress" | "blocked" | "done", "to_do" | "in_progress" | "blocked" | "done"> = {
  "to-do": "to_do",
  "in progress": "in_progress",
  blocked: "blocked",
  done: "done",
};

// Prisma(DB) → API (frontend)
const fromPrismaStatus: Record<"to_do" | "in_progress" | "blocked" | "done", "to-do" | "in progress" | "blocked" | "done"> = {
  to_do: "to-do",
  in_progress: "in progress",
  blocked: "blocked",
  done: "done",
};

// GET /tasks
export async function listTasks(_req: Request, res: Response, next: NextFunction) {
  try {
    const tasks = await prisma.task.findMany({
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        finisher: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      tasks.map((t) => ({
        ...t,
        status: fromPrismaStatus[t.status as keyof typeof fromPrismaStatus],
      }))
    );
  } catch (e) {
    next(e);
  }
}

// GET /tasks/:id
export async function getTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: { assignedUser: true, finisher: true },
    });
    if (!task) throw createError(404, "Task not found");

    res.json({
      ...task,
      status: fromPrismaStatus[task.status as keyof typeof fromPrismaStatus],
    });
  } catch (e) {
    next(e);
  }
}

// POST /tasks
export async function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, description, status, assignedTo } = req.body as {
      title: string;
      description?: string;
      status?: "to-do" | "in progress" | "blocked" | "done";
      assignedTo?: string | null;
    };

    const prismaStatus = status ? toPrismaStatus[status] : "to_do";

    if (assignedTo) {
      const exists = await prisma.user.findUnique({ where: { id: assignedTo } });
      if (!exists) throw createError(400, "assignedTo refers to non-existing user");
    }

    // ✅ Bygg data så att description alltid blir en string
    const data: any = {
      title,
      status: prismaStatus,
      assignedTo: assignedTo ?? null,
      description: typeof description === "undefined" ? "" : description, // <- viktig rad
    };

    const task = await prisma.task.create({ data });

    res.status(201).json({
      ...task,
      status: fromPrismaStatus[task.status as keyof typeof fromPrismaStatus],
    });
  } catch (e) {
    next(e);
  }
}
// PATCH /tasks/:id
export async function updateTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data: any = {};

    if (req.body.title) data.title = req.body.title;
    if (typeof req.body.description !== "undefined") data.description = req.body.description;

    // assignedTo
    if (typeof req.body.assignedTo !== "undefined") {
      if (req.body.assignedTo === null) {
        data.assignedTo = null;
      } else {
        const user = await prisma.user.findUnique({ where: { id: req.body.assignedTo } });
        if (!user) throw createError(400, "assignedTo refers to non-existing user");
        data.assignedTo = req.body.assignedTo;
      }
    }

    // status & finishedAt/finishedBy
    if (req.body.status) {
      const incoming = req.body.status as "to-do" | "in progress" | "blocked" | "done";
      const newStatus = toPrismaStatus[incoming];

      const existing = await prisma.task.findUnique({ where: { id } });
      if (!existing) throw createError(404, "Task not found");

      data.status = newStatus;

      if (existing.status !== "done" && newStatus === "done") {
        data.finishedAt = new Date();
        if (req.user) data.finishedBy = req.user.id;
      } else if (newStatus !== "done") {
        data.finishedAt = null;
        data.finishedBy = null;
      }
    }

    const task = await prisma.task.update({ where: { id }, data });
    res.json({
      ...task,
      status: fromPrismaStatus[task.status as keyof typeof fromPrismaStatus],
    });
  } catch (e: any) {
    if (e?.code === "P2025") return next(createError(404, "Task not found"));
    next(e);
  }
}

// DELETE /tasks/:id
export async function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (e: any) {
    if (e?.code === "P2025") return next(createError(404, "Task not found"));
    next(e);
  }
}
