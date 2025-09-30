import { z } from "zod";

export const createTaskSchema = z.object({
  body: z.object({ 
    title: z.string().min(1),
    description: z.string().optional(),
    status: z.enum(["to-do", "in progress", "blocked", "done"]).optional(),
    assignedTo: z.string().cuid().nullable().optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(["to-do", "in progress", "blocked", "done"]).optional(),
    assignedTo: z.string().cuid().nullable().optional(),
  }),
});

export const taskIdParam = z.object({
  params: z.object({ id: z.string().min(1) }),
});
