import { Hono } from "hono";
import {
  createSellerListingSchema,
  sellerTradeDecisionSchema,
  toggleSellerLiveSchema,
} from "@cgx/shared";
import { apiError, apiSuccess } from "@/core/http/response";
import { requireAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";
import {
  archiveSellerGemListing,
  createSellerGemListing,
  decideSellerIncomingTrade,
  getPublicSellerListingById,
  getSellerStudioOverview,
  listActiveSellerBroadcasts,
  listAllPublicSellerListings,
  toggleSellerLiveBroadcast,
} from "@/modules/seller/seller.service";

export const sellerRoutes = new Hono<{ Variables: AuthVariables }>();
export const publicListingsRoutes = new Hono<{ Variables: AuthVariables }>();

/**
 * GET /api/v1/listings
 * Public feed of active Seller-published gemstones + active Seller Live Broadcasts.
 */
publicListingsRoutes.get("/", async (c) => {
  const listings = await listAllPublicSellerListings();
  const liveBroadcasts = listActiveSellerBroadcasts();
  return apiSuccess(c, { listings, liveBroadcasts }, "Live seller listings retrieved");
});

/**
 * GET /api/v1/listings/:id
 * Public single Seller-published gemstone lookup for `/marketplace/[id]`.
 */
publicListingsRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");
  if (!id) {
    return apiError(c, "VALIDATION_ERROR", "Listing ID is required", 400);
  }
  const listing = await getPublicSellerListingById(id);
  if (!listing) {
    return apiError(c, "NOT_FOUND", "Gemstone listing not found", 404);
  }
  return apiSuccess(c, { listing }, "Gemstone listing retrieved");
});

/**
 * GET /api/v1/seller/studio
 * Returns the authenticated Seller's published gems, incoming buyer bids/offers, and live desk state.
 */
sellerRoutes.get("/studio", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const payload = await getSellerStudioOverview(session.userId);
  return apiSuccess(c, payload, "Seller Studio overview retrieved");
});

/**
 * POST /api/v1/seller/listings
 * Publishes a new certified gemstone listing live to the CGX Marketplace.
 */
sellerRoutes.post("/listings", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = createSellerListingSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid gemstone listing details",
      400
    );
  }

  const listing = await createSellerGemListing(session.userId, parsed.data);
  return apiSuccess(c, { listing }, "Gemstone published live to CGX Marketplace", 201);
});

/**
 * DELETE /api/v1/seller/listings/:id
 * Archives a gemstone listing from the Seller's Vault.
 */
sellerRoutes.delete("/listings/:id", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const listingId = c.req.param("id");
  if (!listingId) {
    return apiError(c, "VALIDATION_ERROR", "Listing ID is required", 400);
  }
  await archiveSellerGemListing(session.userId, listingId);
  return apiSuccess(c, { archivedId: listingId }, "Listing archived");
});

/**
 * PATCH /api/v1/seller/trades/:tradeId/decision
 * Real Seller approval, counter-offer price return, or decline on an incoming buyer bid/offer.
 */
sellerRoutes.patch("/trades/:tradeId/decision", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const tradeId = c.req.param("tradeId");
  if (!tradeId) {
    return apiError(c, "VALIDATION_ERROR", "Trade ID is required", 400);
  }
  const body = await c.req.json();
  const parsed = sellerTradeDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid seller trade decision",
      400
    );
  }

  const updated = await decideSellerIncomingTrade(session.userId, tradeId, parsed.data);
  return apiSuccess(c, { trade: updated }, "Seller decision saved");
});

/**
 * POST /api/v1/seller/live/toggle
 * Starts or stops the Seller's Live Video Broadcast Desk.
 */
sellerRoutes.post("/live/toggle", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = toggleSellerLiveSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(c, "VALIDATION_ERROR", "Invalid broadcast settings", 400);
  }

  const liveSession = await toggleSellerLiveBroadcast(session.userId, parsed.data);
  return apiSuccess(
    c,
    { liveSession },
    liveSession.isLive ? "Your Showroom is now LIVE on CGX!" : "Live broadcast ended"
  );
});
