import { Hono } from "hono";
import { appConfig } from "@cgx/shared";
import { apiSuccess } from "@/core/http/response";

export const healthRoutes = new Hono();

healthRoutes.get("/", (c) => {
  return apiSuccess(
    c,
    {
      service: `${appConfig.name} Backend API`,
      fullName: appConfig.fullName,
      version: "0.1.0",
      status: "healthy",
      timestamp: new Date().toISOString(),
    },
    "CGX Backend API is operational"
  );
});
