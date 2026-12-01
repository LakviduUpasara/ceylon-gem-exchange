import { Hono } from "hono";
import {
  activateSellerShowroomSchema,
  loginSchema,
  registerSchema,
  switchWorkspaceModeSchema,
} from "@cgx/shared";
import { apiError, apiSuccess } from "@/core/http/response";
import { requireAuthMiddleware, type AuthVariables } from "@/core/middleware/auth.middleware";
import {
  activateSellerShowroomOnAccount,
  getUserProfileById,
  loginUnifiedAccount,
  registerUnifiedAccount,
  switchUserWorkspaceMode,
} from "@/modules/auth/auth.service";

export const authRoutes = new Hono<{ Variables: AuthVariables }>();

/**
 * POST /api/v1/auth/register
 * Creates a single unified CGX account (always able to buy; optionally opens a Seller Showroom).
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
  return apiSuccess(c, payload, "Unified CGX account created", 201);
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
