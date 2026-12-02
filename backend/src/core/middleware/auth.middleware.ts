import type { Context, Next } from "hono";
import type { AuthenticatedSession, PlatformRole } from "@cgx/shared";
import { createSupabaseAnonClient } from "@/infrastructure/supabase/client";
import { verifyLocalAccessToken } from "@/modules/auth/token";
import { AppError } from "@/core/errors/app-error";

export interface AuthVariables {
  session: AuthenticatedSession | null;
}

export async function optionalAuthMiddleware(c: Context<{ Variables: AuthVariables }>, next: Next) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    c.set("session", null);
    return next();
  }

  const token = authHeader.slice(7).trim();

  // Fast-path: verify signed 7-day CGX session JWT first (zero network latency)
  const localPayload = verifyLocalAccessToken(token);
  if (localPayload) {
    c.set("session", {
      userId: localPayload.sub,
      email: localPayload.email,
      platformRole: localPayload.role,
    });
    return next();
  }

  // Fallback: verify raw Supabase Auth JWT directly when provided
  const supabase = createSupabaseAnonClient();
  if (supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user) {
      const role = (data.user.app_metadata?.platform_role as PlatformRole | undefined) ?? "buyer";
      c.set("session", {
        userId: data.user.id,
        email: data.user.email ?? null,
        platformRole: role,
      });
      return next();
    }
  }

  c.set("session", null);
  return next();
}

export async function requireAuthMiddleware(c: Context<{ Variables: AuthVariables }>, next: Next) {
  const session = c.get("session");
  if (!session) {
    throw new AppError("UNAUTHORIZED", "Authentication required", 401);
  }
  return next();
}
