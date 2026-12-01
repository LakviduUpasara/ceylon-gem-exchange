import { Hono } from "hono";
import {
  activateSellerShowroomSchema,
  completeProfileSchema,
  loginSchema,
  oauthExchangeSchema,
  registerSchema,
  resendEmailOtpSchema,
  switchWorkspaceModeSchema,
  verifyEmailOtpSchema,
} from "@cgx/shared";
import { apiError, apiSuccess } from "@/core/http/response";
import { requireAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";
import {
  activateSellerShowroomOnAccount,
  completeUserOnboardingProfile,
  exchangeOAuthAccessToken,
  getGoogleOAuthUrl,
  getUserProfileById,
  loginUnifiedAccount,
  registerUnifiedAccount,
  resendEmailSignupOtp,
  switchUserWorkspaceMode,
  verifyEmailSignupOtp,
} from "@/modules/auth/auth.service";

export const authRoutes = new Hono<{ Variables: AuthVariables }>();

/**
 * POST /api/v1/auth/register
 * Initiates unified account creation and sends a 6-digit email verification OTP.
 */
authRoutes.post("/register", async (c) => {
  const body = await c.req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid registration details",
      400
    );
  }

  const payload = await registerUnifiedAccount(parsed.data);
  return apiSuccess(c, payload, payload.message, 201);
});

/**
 * POST /api/v1/auth/verify-otp
 * Verifies the 6-digit email OTP code and activates + signs into the unified account.
 */
authRoutes.post("/verify-otp", async (c) => {
  const body = await c.req.json();
  const parsed = verifyEmailOtpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid 6-digit verification code",
      400
    );
  }

  const payload = await verifyEmailSignupOtp(parsed.data);
  return apiSuccess(c, payload, "Email verified and account activated");
});

/**
 * POST /api/v1/auth/resend-otp
 * Resends a fresh 6-digit verification OTP to the user's email address.
 */
authRoutes.post("/resend-otp", async (c) => {
  const body = await c.req.json();
  const parsed = resendEmailOtpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(c, "VALIDATION_ERROR", "Valid email address is required", 400);
  }

  const payload = await resendEmailSignupOtp(parsed.data);
  return apiSuccess(c, payload, payload.message);
});

/**
 * GET /api/v1/auth/oauth/google?redirectTo=http://localhost:3000/auth/callback
 * Returns the official Supabase Google OAuth redirect URL.
 */
authRoutes.get("/oauth/google", async (c) => {
  const redirectTo = c.req.query("redirectTo") ?? "http://localhost:3000/auth/callback";
  const payload = await getGoogleOAuthUrl(redirectTo);
  return apiSuccess(c, payload, "Google OAuth URL generated");
});

/**
 * POST /api/v1/auth/oauth/exchange
 * Exchanges a verified Google/Supabase OAuth access token for a unified CGX profile session.
 */
authRoutes.post("/oauth/exchange", async (c) => {
  const body = await c.req.json();
  const parsed = oauthExchangeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(c, "VALIDATION_ERROR", "Valid OAuth access token is required", 400);
  }

  const payload = await exchangeOAuthAccessToken(parsed.data);
  return apiSuccess(c, payload, "Google account authenticated");
});

/**
 * POST /api/v1/auth/login
 * Signs into a unified CGX account and returns active workspace mode + optional Seller Showroom.
 */
authRoutes.post("/login", async (c) => {
  const body = await c.req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid sign-in details",
      400
    );
  }

  const payload = await loginUnifiedAccount(parsed.data);
  return apiSuccess(c, payload, "Signed in successfully");
});

/**
 * GET /api/v1/auth/me
 * Returns the authenticated user's unified profile.
 */
authRoutes.get("/me", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const profile = await getUserProfileById(session.userId);
  return apiSuccess(c, { user: profile }, "Authenticated profile retrieved");
});

/**
 * PATCH /api/v1/auth/mode
 * Switches the same logged-in user between Buyer Mode and Seller Showroom Mode.
 */
authRoutes.patch("/mode", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = switchWorkspaceModeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(c, "VALIDATION_ERROR", "Mode must be 'buyer' or 'seller'", 400);
  }

  const updated = await switchUserWorkspaceMode(session.userId, parsed.data.mode);
  return apiSuccess(c, { user: updated }, `Switched to ${parsed.data.mode} mode`);
});

/**
 * POST /api/v1/auth/activate-seller
 * Upgrades an existing Buyer's SAME account to also own a Seller Showroom (no second account needed).
 */
authRoutes.post("/activate-seller", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = activateSellerShowroomSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid showroom details",
      400
    );
  }

  const updated = await activateSellerShowroomOnAccount(session.userId, parsed.data);
  return apiSuccess(c, { user: updated }, "Seller Showroom activated on your account", 201);
});

/**
 * POST /api/v1/auth/complete-profile
 * First-time sign-in onboarding: saves Phone Number & Delivery Address for KYC/shipping.
 */
authRoutes.post("/complete-profile", requireAuthMiddleware, async (c) => {
  const session = c.get("session")!;
  const body = await c.req.json();
  const parsed = completeProfileSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      c,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Please provide a valid phone number and address",
      400
    );
  }

  const updated = await completeUserOnboardingProfile(session.userId, parsed.data);
  return apiSuccess(c, { user: updated }, "Trading profile contact details saved");
});
