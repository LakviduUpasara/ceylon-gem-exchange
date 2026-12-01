import { describe, it, expect } from "vitest";
import { app } from "@/app";

describe("Unified Buyer + Seller Auth API (/api/v1/auth)", () => {
  it("registers a buyer account, upgrades the SAME account to Seller Showroom, and switches modes seamlessly", async () => {
    const email = `unified-${Date.now()}@cgx.lk`;

    // 1. Register as Buyer first
    const regRes = await app.request("/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "Saman",
        lastName: "Silva",
        email,
        password: "Password@123",
        countryCode: "LK",
        enableSellerShowroom: false,
      }),
    });
    expect(regRes.status).toBe(201);
    const regJson = await regRes.json();
    expect(regJson.success).toBe(true);
    expect(regJson.data.user.canBuy).toBe(true);
    expect(regJson.data.user.activeMode).toBe("buyer");
    expect(regJson.data.user.sellerBusiness).toBeNull();
    const token = regJson.data.accessToken as string;

    // 2. Switching to Seller before activating showroom is blocked (403)
    const blockedSwitch = await app.request("/api/v1/auth/mode", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mode: "seller" }),
    });
    expect(blockedSwitch.status).toBe(403);

    // 3. Activate Seller Showroom on the EXACT SAME account
    const actRes = await app.request("/api/v1/auth/activate-seller", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        businessName: "Sabaragamuwa Sapphire Vault",
        city: "Ratnapura",
        ngjaLicense: "NGJA-EXP-2026-881",
      }),
    });
    expect(actRes.status).toBe(201);
    const actJson = await actRes.json();
    expect(actJson.data.user.activeMode).toBe("seller");
    expect(actJson.data.user.sellerBusiness.businessName).toBe("Sabaragamuwa Sapphire Vault");

    // 4. Same seller can immediately switch back to Buyer Mode to buy from other dealers
    const toBuyerRes = await app.request("/api/v1/auth/mode", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mode: "buyer" }),
    });
    expect(toBuyerRes.status).toBe(200);
    const toBuyerJson = await toBuyerRes.json();
    expect(toBuyerJson.data.user.activeMode).toBe("buyer");
    expect(toBuyerJson.data.user.canBuy).toBe(true);
  });

  it("logs into seeded Unified Dealer account (Buyer + Seller) and rejects wrong password", async () => {
    const okRes = await app.request("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dealer@cgx.lk",
        password: "Dealer@1234",
      }),
    });
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.data.user.canBuy).toBe(true);
    expect(okJson.data.user.sellerBusiness.slug).toBe("ratna-crown-gems");

    const badRes = await app.request("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "dealer@cgx.lk",
        password: "WrongPassword99",
      }),
    });
    expect(badRes.status).toBe(401);
  });
});
