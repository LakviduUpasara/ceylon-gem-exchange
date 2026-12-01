"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, Store, ShoppingBag, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CgxLogo } from "@/components/common/CgxLogo";
import { useAuth } from "@/hooks/useAuth";
import { apiGetGoogleOAuthUrl, apiLoginUnified } from "@/features/auth/api/auth.api";

const DEMO_ACCOUNTS = [
  {
    label: "Unified Dealer (Buy + Sell)",
    email: "dealer@cgx.lk",
    pass: "Dealer@1234",
    icon: Store,
  },
  {
    label: "Buyer Account",
    email: "buyer@cgx.lk",
    pass: "Buyer@1234",
    icon: ShoppingBag,
  },
  {
    label: "Exchange Admin",
    email: "admin@cgx.lk",
    pass: "Admin@1234",
    icon: ShieldCheck,
  },
] as const;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      if (nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")) {
        window.sessionStorage.setItem("cgx-oauth-next", nextUrl);
      }
      const redirectTo = `${window.location.origin}/auth/callback`;
      const oauthUrl = await apiGetGoogleOAuthUrl(redirectTo);
      window.location.href = oauthUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = await apiLoginUnified({ email, password });
      setSession(payload.user, payload.accessToken, payload.authProvider);

      const safeNext =
        nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : null;

      if (!payload.user.onboardingCompleted) {
        router.push(safeNext ? `/onboarding?next=${encodeURIComponent(safeNext)}` : "/onboarding");
      } else if (safeNext) {
        router.push(safeNext);
      } else if (
        payload.user.platformRole === "admin" ||
        payload.user.platformRole === "super_admin"
      ) {
        router.push("/admin/dashboard");
      } else if (payload.user.activeMode === "seller" && payload.user.sellerBusiness) {
        router.push(`/seller/${payload.user.sellerBusiness.businessId}/dashboard`);
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-5 text-center">
        <CgxLogo variant="emblem" className="mx-auto mb-2.5 h-12 w-auto" />
        <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">Welcome back</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          One unified CGX account for buying, bidding &amp; managing your showroom
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[#3B4E6B]"
          >
            Email address
          </label>
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="dealer@cgx.lk"
            required
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-[#3B4E6B]"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#071B38]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" defaultChecked className="rounded border-[#CBD5E1]" />
            <span className="text-xs text-[#64748B]">Keep me signed in</span>
          </label>
          <Link href="/forgot-password" className="text-xs font-semibold text-[#0B43A8] hover:underline">
            Forgot password?
          </Link>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/35 bg-[#FEE2E2] p-3 text-xs font-medium text-[#991B1B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="w-full bg-[#0B43A8] text-white hover:bg-[#071B38] font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In to Exchange"
          )}
        </Button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F2]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-2.5 text-[11px] font-medium text-[#64748B]">
            or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={googleLoading}
        onClick={handleGoogleSignIn}
        className="flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-[#CBD6E6] bg-white px-4 text-xs font-bold text-[#071B38] shadow-2xs hover:bg-[#F8FAFD] hover:border-[#0B43A8]/50 transition-all disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#0B43A8]" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        {googleLoading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      {/* Quick Local Test Accounts (Autofill for Instant Role Testing) */}
      <div className="mt-5 rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
          Quick Dev Test Accounts (1-Click Fill)
        </p>
        <div className="mt-2 grid gap-1.5">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = acc.icon;
            return (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                  setError(null);
                }}
                className="flex items-center justify-between rounded-lg border border-[#E2E8F2] bg-white px-2.5 py-1.5 text-left text-[11px] hover:border-[#0B43A8] transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#071B38]">
                  <Icon className="h-3.5 w-3.5 text-[#0B43A8]" />
                  {acc.label}
                </span>
                <span className="cgx-numeric text-[10px] text-[#64748B]">{acc.email}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-[#64748B]">
        New to Ceylon Gem Exchange?{" "}
        <Link href="/register" className="font-semibold text-[#0B43A8] hover:underline">
          Create unified account
        </Link>
      </p>
    </div>
  );
}
