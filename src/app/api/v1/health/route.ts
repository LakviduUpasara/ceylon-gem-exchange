import { apiSuccess } from "@/utils/api-response";
import { appConfig } from "@/config/app.config";

export async function GET() {
  return apiSuccess(
    {
      service: appConfig.name,
      fullName: appConfig.fullName,
      version: "0.1.0",
      status: "healthy",
      timestamp: new Date().toISOString(),
    },
    "CGX API is operational"
  );
}
