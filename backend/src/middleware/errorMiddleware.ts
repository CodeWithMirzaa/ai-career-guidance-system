import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
export function errorHandler(
  error: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof ZodError)
    return res.status(422).json({
      error: error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; "),
    });
  const status = error.status || 500;
  if (status >= 500) console.error(error.message);
  res.status(status).json({
    error:
      status >= 500 && status !== 503
        ? "An unexpected server error occurred."
        : error.message,
  });
}
