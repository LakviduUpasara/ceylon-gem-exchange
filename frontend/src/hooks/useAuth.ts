"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAuthStore } from "@/stores/auth.store";

const emptySubscribe = () => () => {};

function isJwtExpired(token: string | null): boolean {
  if (!token) return true;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof decoded.exp === "number") {
      return decoded.exp <= Math.floor(Date.now() / 1000) + 15;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * SSR-safe hook to read the persisted Unified Buyer + Seller auth session without hydration mismatches.
 * Automatically invalidates expired JWTs so API calls never fail silently with stale tokens.
 */
export function useAuth() {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const authProvider = useAuthStore((s) => s.authProvider);
  const setSession = useAuthStore((s) => s.setSession);
  const updateUser = useAuthStore((s) => s.updateUser);
  const setLocalMode = useAuthStore((s) => s.setLocalMode);
  const logout = useAuthStore((s) => s.logout);

  const expired = isHydrated && Boolean(accessToken) && isJwtExpired(accessToken);

  useEffect(() => {
    if (expired) {
      logout();
    }
  }, [expired, logout]);

  const validSession = isHydrated && Boolean(user && accessToken) && !expired;

  return {
    isHydrated,
    isAuthenticated: validSession,
    user: validSession ? user : null,
    accessToken: validSession ? accessToken : null,
    authProvider: validSession ? authProvider : null,
    setSession,
    updateUser,
    setLocalMode,
    logout,
  };
}
