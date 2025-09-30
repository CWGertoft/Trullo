import { ZodObject, ZodError } from "zod";
import { NextFunction, Request, Response } from "express";

export function validate(schema: ZodObject) {
return (req: Request, res: Response, next: NextFunction) => {
try {
schema.parse({ body: req.body, params: req.params, query: req.query });
next();
} catch (e) {
const z = e as ZodError;
res.status(400).json({ error: "Validation error", details: z.flatten() });
}
};
}