import { describe, it, expect } from "vitest";
import { app } from "@/app";

async function loginAsBuyer(): Promise<string> {
  const res = await app.request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "buyer@cgx.lk", password: "Buyer@1234" }),
  });
  const json = await res.json();
  return json.data.accessToken as string;
}

const SAMPLE_GEM = {
  gemId: "royal-blue-sapphire-542",
  gemName: "Royal Ceylon Blue Sapphire",
  gemWeight: "5.42 ct",
  gemImage: "/images/gemstones/royal-blue-sapphire.jpg",
  passportId: "CGX-LK-8841",
  dealerSlug: "ratna-crown-gems",
  dealerName: "Ratna Crown Gems",
  askPriceUsd: 18500,
};

describe("User Trades, Bids & Accepted Escrow API (/api/v1/trades)", () => {
  it("blocks unauthenticated access and persists bids, offers, accepted trades, and escrow confirmation", async () => {
    // 0. Unauthenticated rejected (401)
    const guestRes = await app.request("/api/v1/trades/my");
    expect(guestRes.status).toBe(401);

    const token = await loginAsBuyer();
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 1. Place a Live Bid
    const bidRes = await app.request("/api/v1/trades/bid", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...SAMPLE_GEM, amountUsd: 19200 }),
    });
    expect(bidRes.status).toBe(201);
    const bidJson = await bidRes.json();
    expect(bidJson.data.trade.kind).toBe("bid");
    expect(bidJson.data.trade.status).toBe("leading");
    expect(bidJson.data.trade.amountUsd).toBe(19200);
    const bidId = bidJson.data.trade.id as string;

    // 2. Send a Direct Trade Offer below ask -> pending_seller
    const offerRes = await app.request("/api/v1/trades/offer", {
      method: "POST",
      headers,
      body: JSON.stringify({
        ...SAMPLE_GEM,
        gemId: "padparadscha-215",
        gemName: "Lotus Padparadscha Sapphire",
        askPriceUsd: 14200,
        amountUsd: 13200,
        note: "Cash escrow ready",
      }),
    });
    expect(offerRes.status).toBe(201);
    const offerJson = await offerRes.json();
    expect(offerJson.data.trade.status).toBe("pending_seller");
    const offerId = offerJson.data.trade.id as string;

    // 3. Buy Now -> immediately accepted
    const buyRes = await app.request("/api/v1/trades/buy-now", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...SAMPLE_GEM, amountUsd: 18500 }),
    });
    expect(buyRes.status).toBe(201);
    const buyJson = await buyRes.json();
    expect(buyJson.data.trade.kind).toBe("buy_now");
    expect(buyJson.data.trade.status).toBe("accepted");
    const buyId = buyJson.data.trade.id as string;

    // 4. Dealer sends a counter-offer price back -> countered
    const counterRes = await app.request(`/api/v1/trades/${offerId}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ action: "dealer_counter", counterAmountUsd: 13800 }),
    });
    expect(counterRes.status).toBe(200);
    const counterJson = await counterRes.json();
    expect(counterJson.data.trade.status).toBe("countered");
    expect(counterJson.data.trade.counterOfferUsd).toBe(13800);

    // 4b. Buyer accepts the dealer's counter-offer -> accepted at $13,800
    const acceptRes = await app.request(`/api/v1/trades/${offerId}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ action: "accept_counter" }),
    });
    expect(acceptRes.status).toBe(200);
    const acceptJson = await acceptRes.json();
    expect(acceptJson.data.trade.status).toBe("accepted");
    expect(acceptJson.data.trade.amountUsd).toBe(13800);

    // 5. Confirm Escrow Payment on the Buy Now accepted trade -> escrow_paid
    const payRes = await app.request(`/api/v1/trades/${buyId}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ action: "confirm_escrow" }),
    });
    expect(payRes.status).toBe(200);
    const payJson = await payRes.json();
    expect(payJson.data.trade.status).toBe("escrow_paid");

    // 6. Revert leading bid -> reverted
    const revertRes = await app.request(`/api/v1/trades/${bidId}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ action: "revert_bid" }),
    });
    expect(revertRes.status).toBe(200);
    const revertJson = await revertRes.json();
    expect(revertJson.data.trade.status).toBe("reverted");

    // 7. Fetch /my -> verify exact persisted records & summary counts
    const listRes = await app.request("/api/v1/trades/my", { headers });
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.data.trades.length).toBeGreaterThanOrEqual(3);
    expect(listJson.data.summary.acceptedTrades).toBeGreaterThanOrEqual(1);
    expect(listJson.data.summary.escrowPaidOrders).toBeGreaterThanOrEqual(1);
  });
});
