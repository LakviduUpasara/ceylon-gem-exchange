import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { getBackendEnv } from "@/config/env";
import { apiError } from "@/core/http/response";
import { globalErrorHandler } from "@/core/middleware/error.middleware";
import { optionalAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";
import { healthRoutes } from "@/modules/health/health.routes";
import { authRoutes } from "@/modules/auth/auth.routes";
import { tradingRoutes } from "@/modules/trading/trading.routes";
import { tradesRoutes } from "@/modules/trades/trades.routes";
import { publicListingsRoutes, sellerRoutes } from "@/modules/seller/seller.routes";
import { currencyRoutes } from "@/modules/currency/currency.routes";
import { marketOverviewRoutes } from "@/modules/market-overview/market-overview.routes";

export function createApp() {
  const env = getBackendEnv();
  const app = new Hono<{ Variables: AuthVariables }>();

  app.use("*", secureHeaders());
  app.use(
    "/api/*",
    cors({
      origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
      credentials: true,
    })
  );
  app.use("/api/*", optionalAuthMiddleware);

  // Versioned REST API (/api/v1)
  const v1 = new Hono<{ Variables: AuthVariables }>();
  v1.route("/health", healthRoutes);
  v1.route("/auth", authRoutes);
  v1.route("/currency", currencyRoutes);
  v1.route("/trading", tradingRoutes);
  v1.route("/trades", tradesRoutes);
  v1.route("/seller", sellerRoutes);
  v1.route("/listings", publicListingsRoutes);
  v1.route("/market-overview", marketOverviewRoutes);

  app.route("/api/v1", v1);

  app.notFound((c) => apiError(c, "NOT_FOUND", `Route ${c.req.path} not found`, 404));
  app.onError(globalErrorHandler);

  return app;
}

export const app = createApp();
