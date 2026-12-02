import { Hono } from "hono";
import {
  createBuyNowTradeSchema,
  createOfferTradeSchema,
  placeBidTradeSchema,
  updateTradeStatusSchema,
} from "@cgx/shared";
import { apiError, apiSuccess } from "@/core/http/response";
import { requireAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";
import {
  getMyTradesActivity,
  recordUserBid,
  recordUserBuyNow,
  recordUserTradeOffer,
  updateUserTradeStatus,
} from "@/modules/trades/trades.service";

export const tradesRoutes = new Hono<{ Variables: AuthVariables }>();

/**
 * GET /api/v1/trades/my
 * Lists all real bids, direct offers, accepted trades, and escrow orders for the signed-in user.
 */
tradesRoutes.get("/my", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const payload = await getMyTradesActivity(session.userId);
  return apiSuccess(c, payload, "User trading activity retrieved");
});

/**
 * POST /api/v1/trades/bid
 * Records a verified bid placed on a gemstone lot or live auction room.
 */
tradesRoutes.post("/bid", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = placeBidTradeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid bid details",
      400
    );
  }

  const record = await recordUserBid(session.userId, parsed.data);
  return apiSuccess(c, { trade: record }, "Live bid recorded", 201);
});

/**
 * POST /api/v1/trades/offer
 * Records a direct trade offer sent to a verified Sri Lankan dealer.
 */
tradesRoutes.post("/offer", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = createOfferTradeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid trade offer details",
      400
    );
  }

  const record = await recordUserTradeOffer(session.userId, parsed.data);
  const message =
    record.status === "accepted"
      ? "Offer matched asking price and was immediately accepted!"
      : "Direct trade offer sent to dealer";
  return apiSuccess(c, { trade: record }, message, 201);
});

/**
 * POST /api/v1/trades/buy-now
 * Locks an instant Buy Now Escrow trade as Accepted.
 */
tradesRoutes.post("/buy-now", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = createBuyNowTradeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid Buy Now details",
      400
    );
  }

  const record = await recordUserBuyNow(session.userId, parsed.data);
  return apiSuccess(c, { trade: record }, "Buy Now trade accepted & reserved in escrow", 201);
});

/**
 * PATCH /api/v1/trades/:id/status
 * Updates a trade/bid (revert bid, accept trade, confirm escrow payment, or cancel).
 */
tradesRoutes.patch("/:id/status", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const tradeId = c.req.param("id");
  if (!tradeId) {
    return apiError(c, "VALIDATION_ERROR", "Trade ID is required", 400);
  }
  const body = await c.req.json();
  const parsed = updateTradeStatusSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid trade action",
      400
    );
  }

  const updated = await updateUserTradeStatus(session.userId, tradeId, parsed.data);
  return apiSuccess(c, { trade: updated }, "Trade status updated");
});
