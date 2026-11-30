import { Hono } from "hono";
import { createTradeOfferSchema } from "@cgx/shared";
import { apiSuccess } from "@/core/http/response";
import { requireAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";

export const tradingRoutes = new Hono<{ Variables: AuthVariables }>();

tradingRoutes.post("/offers", requireAuthMiddleware, async (c) => {
  const body = await c.req.json();
  const validated = createTradeOfferSchema.parse(body);
  const session = c.get("session");

  return apiSuccess(
    c,
    {
      status: "scaffold_ready",
      buyerId: session?.userId,
      offer: validated,
    },
    "Trade offer schema validated (persistence to be connected in Phase 2)",
    201
  );
});
