import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ApiErrorCode, ApiErrorResponse, ApiSuccessResponse } from "@cgx/shared";

export function apiSuccess<T>(
  c: Context,
  data: T,
  message = "Operation completed",
  status: ContentfulStatusCode = 200
) {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    message,
  };
  return c.json(payload, status);
}

export function apiError(
  c: Context,
  code: ApiErrorCode,
  message: string,
  status: ContentfulStatusCode = 400,
  details?: Record<string, unknown>
) {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  };
  return c.json(payload, status);
}
