"use client";

import { useSyncExternalStore } from "react";
import { useAuthStore } from "@/stores/auth.store";

const emptySubscribe = () => () => {};

/**
 * SSR-safe hook to read the persisted Unified Buyer + Seller auth session without hydration mismatches.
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

  return {
    isHydrated,
    isAuthenticated: isHydrated && Boolean(user && accessToken),
    user: isHydrated ? user : null,
    accessToken: isHydrated ? accessToken : null,
    authProvider: isHydrated ? authProvider : null,
    setSession,
    updateUser,
    setLocalMode,
    logout,
  };
}
