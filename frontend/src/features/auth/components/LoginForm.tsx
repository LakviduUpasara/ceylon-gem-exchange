"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, Store, ShoppingBag, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CgxLogo } from "@/components/common/CgxLogo";
import { useAuth } from "@/hooks/useAuth";
import { apiLoginUnified } from "@/features/auth/api/auth.api";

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
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = await apiLoginUnified({ email, password });
      setSession(payload.user, payload.accessToken, payload.authProvider);

      if (nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")) {
        router.push(nextUrl);
      } else if (
        payload.user.platformRole === "admin" ||
        payload.user.platformRole === "super_admin"
      ) {
        router.push("/admin/dashboard");
      } else if (payload.user.activeMode === "seller" && payload.user.sellerBusiness) {
        router.push(`/seller/${payload.user.sellerBusiness.businessId}/dashboard`);
      } else {
        router.push("/buyer/dashboard");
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
