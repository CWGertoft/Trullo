import { NextFunction, Request, Response } from "express";
import createError from "http-errors";

export function notFound(_req: Request, _res: Response, next: NextFunction) {
next(createError(404, "Resource not found"));
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
const status = err.status || 500;
const message = err.message || "Internal Server Error";
if (process.env.NODE_ENV !== "production") {
console.error(err);
}
res.status(status).json({ error: message });
}