import { describe, it, expect } from "vitest";
import { app } from "@/app";

describe("Unified Buyer + Seller Auth API with Email OTP (/api/v1/auth)", () => {
  it("rejects mismatched confirmPassword, completes 6-digit OTP signup, upgrades to Seller, and switches modes", async () => {
    const email = `unified-otp-${Date.now()}@cgx.lk`;

    // 0. Mismatched confirmPassword rejected (400)
    const mismatchRes = await app.request("/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "Saman",
        lastName: "Silva",
        email,
        password: "Password@123",
        confirmPassword: "Different@123",
        countryCode: "LK",
        enableSellerShowroom: false,
      }),
    });
    expect(mismatchRes.status).toBe(400);

    // 1. Register -> receives 6-digit email OTP verification requirement
    const regRes = await app.request("/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "Saman",
        lastName: "Silva",
        email,
        password: "Password@123",
        confirmPassword: "Password@123",
        countryCode: "LK",
        enableSellerShowroom: false,
      }),
    });
    expect(regRes.status).toBe(201);
    const regJson = await regRes.json();
    expect(regJson.success).toBe(true);
    expect(regJson.data.requiresEmailVerification).toBe(true);
    expect(regJson.data.devOtpPreview).toMatch(/^\d{6}$/);

    // 2. Wrong OTP fails (401)
    const badOtpRes = await app.request("/api/v1/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp: "000000" }),
    });
    expect(badOtpRes.status).toBe(401);

    // 3. Resend OTP produces fresh 6-digit code
    const resendRes = await app.request("/api/v1/auth/resend-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    expect(resendRes.status).toBe(200);
    const resendJson = await resendRes.json();
    const freshOtp = resendJson.data.devOtpPreview as string;
    expect(freshOtp).toMatch(/^\d{6}$/);

    // 4. Verify fresh OTP activates account & returns session (first-time user -> onboardingCompleted: false)
    const verifyRes = await app.request("/api/v1/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp: freshOtp }),
    });
    expect(verifyRes.status).toBe(200);
    const verifyJson = await verifyRes.json();
    expect(verifyJson.data.user.canBuy).toBe(true);
    expect(verifyJson.data.user.activeMode).toBe("buyer");
    expect(verifyJson.data.user.onboardingCompleted).toBe(false);
    const token = verifyJson.data.accessToken as string;

    // 4b. Complete first-time onboarding with Phone Number & Address
    const onboardRes = await app.request("/api/v1/auth/complete-profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        phoneNumber: "+94 77 555 9012",
        addressLine: "No. 14, Gem Palace Lane",
        addressLine2: "Suite 2A, Sapphire Wing",
        addressLine3: "Near Main Clock Tower",
        city: "Ratnapura",
        stateProvince: "Sabaragamuwa",
        postalCode: "70000",
        countryCode: "LK",
      }),
    });
    expect(onboardRes.status).toBe(200);
    const onboardJson = await onboardRes.json();
    expect(onboardJson.data.user.onboardingCompleted).toBe(true);
    expect(onboardJson.data.user.phoneNumber).toBe("+94 77 555 9012");
    expect(onboardJson.data.user.addressLine).toBe("No. 14, Gem Palace Lane");
    expect(onboardJson.data.user.addressLine2).toBe("Suite 2A, Sapphire Wing");
    expect(onboardJson.data.user.addressLine3).toBe("Near Main Clock Tower");
    expect(onboardJson.data.user.stateProvince).toBe("Sabaragamuwa");
    expect(onboardJson.data.user.postalCode).toBe("70000");
    expect(onboardJson.data.user.city).toBe("Ratnapura");

    // 5. Activate Seller Showroom on the EXACT SAME account (with BR verification)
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
        verificationType: "br",
        brNumber: "PV-00248192",
        businessLegalType: "Private Limited (Pvt Ltd)",
      }),
    });
    expect(actRes.status).toBe(201);
    const actJson = await actRes.json();
    expect(actJson.data.user.activeMode).toBe("seller");
    expect(actJson.data.user.sellerBusiness.verificationType).toBe("br");
    expect(actJson.data.user.sellerBusiness.brNumber).toBe("PV-00248192");

    // 6. Switch back to Buyer Mode on the same account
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
