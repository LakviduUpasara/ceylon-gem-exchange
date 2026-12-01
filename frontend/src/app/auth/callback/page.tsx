"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CgxLogo } from "@/components/common/CgxLogo";
import { useAuth } from "@/hooks/useAuth";
import { apiExchangeOAuthToken } from "@/features/auth/api/auth.api";

export default function OAuthCallbackPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function completeGoogleAuth() {
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const queryParams = new URLSearchParams(window.location.search);

        const oauthError =
          hashParams.get("error_description") ??
          queryParams.get("error_description") ??
          hashParams.get("error") ??
          queryParams.get("error");

        if (oauthError) {
          if (!cancelled) setError(oauthError);
          return;
        }

        const accessToken = hashParams.get("access_token");
        if (!accessToken) {
          if (!cancelled) {
            setError(
              "Google sign-in did not return an access token. Ensure Supabase Auth uses Implicit flow or valid Redirect URLs."
            );
          }
          return;
        }

        const payload = await apiExchangeOAuthToken(accessToken);
        if (cancelled) return;

        setSession(payload.user, payload.accessToken, payload.authProvider);

        const savedNext = window.sessionStorage.getItem("cgx-oauth-next");
        window.sessionStorage.removeItem("cgx-oauth-next");
        const safeNext =
          savedNext && savedNext.startsWith("/") && !savedNext.startsWith("//") ? savedNext : null;

        if (!payload.user.onboardingCompleted) {
          router.replace(
            safeNext ? `/onboarding?next=${encodeURIComponent(safeNext)}` : "/onboarding"
          );
          return;
        }

        if (safeNext) {
          router.replace(safeNext);
        } else if (
          payload.user.platformRole === "admin" ||
          payload.user.platformRole === "super_admin"
        ) {
          router.replace("/admin/dashboard");
        } else if (payload.user.activeMode === "seller" && payload.user.sellerBusiness) {
          router.replace(`/seller/${payload.user.sellerBusiness.businessId}/dashboard`);
        } else {
          router.replace("/");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to complete Google sign-in.");
        }
      }
    }

    void completeGoogleAuth();
    return () => {
      cancelled = true;
    };
  }, [router, setSession]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#040F21] px-4 text-white">
      <div className="max-w-md w-full rounded-3xl border border-[#D4AF37]/35 bg-[#071B38] p-8 text-center shadow-2xl">
        <CgxLogo variant="emblem" className="mx-auto mb-4 h-12 w-auto" />
        {error ? (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EA3943]/15 text-[#FF8A90]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-serif-luxury mt-4 text-xl font-bold text-white">
              Google Sign-In Could Not Complete
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#CBD9EE]">{error}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/login">
                <Button className="bg-[#D4AF37] text-xs font-bold text-[#071B38]">
                  Back to Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  variant="outline"
                  className="border-white/25 bg-white/5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#D4AF37]" />
            <h1 className="font-serif-luxury mt-4 text-xl font-bold text-white">
              Completing Google Verification
            </h1>
            <p className="mt-2 text-xs text-[#B8D5F5]">
              Syncing your unified Ceylon Gem Exchange profile...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
