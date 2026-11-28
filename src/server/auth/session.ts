import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PlatformRole } from "@/config/permissions.config";

export interface AuthenticatedSession {
  userId: string;
  email: string | null;
  platformRole: PlatformRole;
}

/**
 * Resolves the authenticated user from Supabase Auth.
 * Returns null if unauthenticated or if Supabase is not yet configured.
 */
export async function getAuthenticatedSession(): Promise<AuthenticatedSession | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const role = (user.app_metadata?.platform_role as PlatformRole | undefined) ?? "buyer";

  return {
    userId: user.id,
    email: user.email ?? null,
    platformRole: role,
  };
}
