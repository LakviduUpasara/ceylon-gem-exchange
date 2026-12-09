import { describe, it, expect } from "vitest";
import { app } from "@/app";

async function login(email: string, password: string): Promise<string> {
  const res = await app.request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  return json.data.accessToken as string;
}

describe("Two-Sided Seller Studio, Live Listings & Counter-Offer Flow (/api/v1/seller)", () => {
  it("publishes a Seller gem live, receives a Buyer offer, sends a real Seller counter-offer, and toggles Live Desk", async () => {
    const sellerToken = await login("dealer@cgx.lk", "Dealer@1234");
    const buyerToken = await login("buyer@cgx.lk", "Buyer@1234");

    const sellerHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sellerToken}`,
    };
    const buyerHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${buyerToken}`,
    };

    // 1. Seller publishes a brand-new gemstone listing
    const pubRes = await app.request("/api/v1/seller/listings", {
      method: "POST",
      headers: sellerHeaders,
      body: JSON.stringify({
        name: "Pelmadulla Royal Cornflower Sapphire",
        type: "Blue Sapphire",
        weight: "4.25 ct",
        priceUsd: 16500,
        origin: "Pelmadulla",
        labName: "GRS",
        qualityGrade: "AAA",
        unheated: true,
        isAuction: false,
        description: "Exceptional unheated Pelmadulla cornflower blue sapphire with GRS Swiss report.",
        image: "/images/gemstones/royal-blue-sapphire.jpg",
      }),
    });
    expect(pubRes.status).toBe(201);
    const pubJson = await pubRes.json();
    const gem = pubJson.data.listing;
    expect(gem.passport).toMatch(/^CGX-LK-\d{4}$/);

    // 2. Public Marketplace API returns the newly published gem
    const publicListRes = await app.request("/api/v1/listings");
    expect(publicListRes.status).toBe(200);
    const publicListJson = await publicListRes.json();
    expect(publicListJson.data.listings.some((l: { id: string }) => l.id === gem.id)).toBe(true);

    // 3. Buyer sends a Direct Trade Offer on that EXACT Seller gem
    const offerRes = await app.request("/api/v1/trades/offer", {
      method: "POST",
      headers: buyerHeaders,
      body: JSON.stringify({
        gemId: gem.id,
        gemName: gem.name,
        gemWeight: gem.weight,
        gemImage: gem.image,
        passportId: gem.passport,
        dealerSlug: gem.dealerSlug,
        dealerName: gem.dealerName,
        askPriceUsd: gem.priceUsd,
        amountUsd: 14800,
        note: "Ready for escrow today",
      }),
    });
    expect(offerRes.status).toBe(201);
    const offerJson = await offerRes.json();
    const tradeId = offerJson.data.trade.id as string;

    // 4. Seller sees the Buyer's offer inside Seller Studio
    const studioRes = await app.request("/api/v1/seller/studio", { headers: sellerHeaders });
    expect(studioRes.status).toBe(200);
    const studioJson = await studioRes.json();
    expect(studioJson.data.incomingTrades.some((t: { id: string }) => t.id === tradeId)).toBe(true);

    // 5. Seller sends a real Counter-Offer price back ($15,600)
    const decisionRes = await app.request(`/api/v1/seller/trades/${tradeId}/decision`, {
      method: "PATCH",
      headers: sellerHeaders,
      body: JSON.stringify({
        decision: "counter",
        counterAmountUsd: 15600,
        note: "Best dealer net with Brinks shipping included",
      }),
    });
    expect(decisionRes.status).toBe(200);
    const decisionJson = await decisionRes.json();
    expect(decisionJson.data.trade.status).toBe("countered");
    expect(decisionJson.data.trade.counterOfferUsd).toBe(15600);

    // 6. Buyer sees the Seller's EXACT counter-offer price in /api/v1/trades/my!
    const buyerTradesRes = await app.request("/api/v1/trades/my", { headers: buyerHeaders });
    expect(buyerTradesRes.status).toBe(200);
    const buyerTradesJson = await buyerTradesRes.json();
    const matched = buyerTradesJson.data.trades.find((t: { id: string }) => t.id === tradeId);
    expect(matched.status).toBe("countered");
    expect(matched.counterOfferUsd).toBe(15600);

    // 7. Seller starts Live Video Broadcast Desk
    const liveRes = await app.request("/api/v1/seller/live/toggle", {
      method: "POST",
      headers: sellerHeaders,
      body: JSON.stringify({
        isLive: true,
        title: "Ratna Crown Live Sapphire Showcase",
        activeListingId: gem.id,
      }),
    });
    expect(liveRes.status).toBe(200);
    const liveJson = await liveRes.json();
    expect(liveJson.data.liveSession.isLive).toBe(true);
  });
});
