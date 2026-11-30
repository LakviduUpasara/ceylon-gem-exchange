import type { Context } from "hono";
import { ZodError } from "zod";
import { AppError } from "@/core/errors/app-error";
import { apiError } from "@/core/http/response";

export function globalErrorHandler(err: Error, c: Context) {
  if (err instanceof AppError) {
    return apiError(c, err.code, err.message, err.status, err.details);
  }

  if (err instanceof ZodError) {
    return apiError(c, "VALIDATION_ERROR", "Request validation failed", 422, {
      issues: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  console.error("[CGX Backend Error]", err);
  return apiError(c, "INTERNAL_ERROR", "An unexpected server error occurred", 500);
}
