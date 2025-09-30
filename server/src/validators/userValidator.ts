import { z } from "zod";

export const userIdParam = z.object({ params: z.object({ id: z.string().cuid() }) });

export const createUserSchema = z.object({
body: z.object({
name: z.string().min(1),
email: z.string().email(),
password: z.string().min(8),
role: z.enum(["USER", "ADMIN"]).optional()
})
});

export const updateUserSchema = z.object({
params: z.object({ id: z.string().cuid() }),
body: z.object({
name: z.string().min(1).optional(),
email: z.string().email().optional(),
password: z.string().min(8).optional(),
role: z.enum(["USER", "ADMIN"]).optional()
}).refine(data => Object.keys(data).length > 0, { message: "No fields to update" })
});