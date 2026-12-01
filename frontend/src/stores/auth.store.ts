"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUserProfile, WorkspaceMode } from "@cgx/shared";

interface AuthState {
  user: AuthUserProfile | null;
  accessToken: string | null;
  authProvider: "supabase" | "local_dev" | null;
  setSession: (
    user: AuthUserProfile,
    accessToken: string,
    authProvider: "supabase" | "local_dev"
  ) => void;
  updateUser: (user: AuthUserProfile) => void;
  setLocalMode: (mode: WorkspaceMode) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      authProvider: null,
      setSession: (user, accessToken, authProvider) =>
        set({ user, accessToken, authProvider }),
      updateUser: (user) => set({ user }),
      setLocalMode: (mode) =>
        set((state) => ({
          user: state.user ? { ...state.user, activeMode: mode } : null,
        })),
      logout: () => set({ user: null, accessToken: null, authProvider: null }),
    }),
    {
      name: "cgx-unified-auth-session",
    }
  )
);
