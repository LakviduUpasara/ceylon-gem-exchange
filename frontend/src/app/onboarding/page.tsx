"use client";

import { Suspense, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ShieldCheck,
  Truck,
  BellRing,
  Loader2,
  SkipForward,
  Lock,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/header/PublicHeader";
import { useAuth } from "@/hooks/useAuth";
import { ContactAddressForm } from "@/features/auth/components/ContactAddressForm";

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { isHydrated, isAuthenticated, user, accessToken, authProvider, setSession } = useAuth();

  const resolveDestination = useCallback(() => {
    if (nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")) {
      return nextUrl;
    }
    if (user?.platformRole === "admin" || user?.platformRole === "super_admin") {
      return "/admin/dashboard";
    }
    if (user?.activeMode === "seller" && user.sellerBusiness) {
      return `/seller/${user.sellerBusiness.businessId}/dashboard`;
    }
    return "/";
  }, [nextUrl, user]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }
    if (user.onboardingCompleted) {
      router.replace(resolveDestination());
    }
  }, [isHydrated, isAuthenticated, user, resolveDestination, router]);

  if (!isHydrated || !isAuthenticated || !user || !accessToken || user.onboardingCompleted) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6F8FC]">
        <PublicHeader />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-[#0B43A8]" />
            <p className="text-xs font-semibold tracking-wider text-[#475569]">
              Preparing your CGX Trading Workspace...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSkipForNow = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("cgx-onboarding-skipped", "1");
    }
    router.replace(resolveDestination());
  };

  const initials = `${user.firstName?.[0] ?? "C"}${user.lastName?.[0] ?? "G"}`.toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#071B38]">
      {/* Real CGX Top Navigation Bar */}
      <PublicHeader />

      {/* Full-Width E-Commerce Stepper Strip */}
      <div className="border-b border-[#E2E8F2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Account setup progress" className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#087A60]">
              <CheckCircle2 className="h-4 w-4 text-[#16C784]" />
              <span>1. Account Verified</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#071B38] px-3 py-1 font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8CC6E]" />
              <span>2. Contact &amp; Shipping Address</span>
            </span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-[#CBD5E1] sm:block" />
            <span className="hidden font-medium text-[#64748B] sm:inline">
              3. Start Trading
            </span>
          </nav>

          <button
            type="button"
            onClick={handleSkipForNow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5F2] bg-[#F8FAFD] px-3.5 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#0B43A8]/40 hover:bg-[#EFF6FF] hover:text-[#0B43A8]"
          >
            Skip for now
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Full-Screen Structured Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          {/* Primary E-Commerce Contact & Multi-Line Address Panel */}
          <section className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F2] pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#071B38] to-[#0B43A8] text-sm font-bold text-[#E8CC6E] shadow-xs">
                  {initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-serif-luxury text-xl font-bold text-[#071B38] sm:text-2xl">
                      Welcome to CGX, {user.firstName}!
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#16C784]/35 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                      <CheckCircle2 className="h-3 w-3 text-[#16C784]" />
                      Verified
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Complete your phone number &amp; default shipping address for fast checkout, or
                    skip and set it up anytime in Settings.
                  </p>
                </div>
              </div>
            </div>

            <ContactAddressForm
              user={user}
              accessToken={accessToken}
              submitLabel="Save & Start Trading"
              onSkip={handleSkipForNow}
              onSuccess={(updatedUser) => {
                if (typeof window !== "undefined") {
                  window.sessionStorage.removeItem("cgx-onboarding-skipped");
                }
                setSession(updatedUser, accessToken, authProvider ?? "supabase");
                router.replace(resolveDestination());
              }}
            />
          </section>

          {/* Right Luxury Trust & Account Summary Sidebar */}
          <aside className="space-y-4">
            {/* Account Status Card */}
            <div className="overflow-hidden rounded-2xl border border-[#071B38]/15 bg-gradient-to-br from-[#040F21] via-[#071B38] to-[#0B2A5B] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  Member Profile
                </span>
                <Sparkles className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="mt-2 text-sm font-bold text-white">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-[#B8D5F5]">{user.email}</p>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Unified Account</span>
                  <span className="font-semibold text-[#8EE6C1]">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Live Auctions &amp; Bidding</span>
                  <span className="font-semibold text-white">Unlocked</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Default Delivery Address</span>
                  <span className="font-semibold text-[#E8CC6E]">Optional now</span>
                </div>
              </div>
            </div>

            {/* Why CGX Collects Shipping Details */}
            <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
                Why Add Your Shipping Details?
              </h2>
              <ul className="mt-3.5 space-y-3 text-xs text-[#475569]">
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0B43A8]">
                    <Truck className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">Insured Armored Logistics</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      Pre-fills Brinks, Malca-Amit, and DHL Express insured gemstone delivery.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF7E0] text-[#9A7414]">
                    <BellRing className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">Instant Outbid &amp; Offer Alerts</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      Receive WhatsApp / SMS alerts when dealers accept offers or you are outbid.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#087A60]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">NGJA Export &amp; Escrow Safety</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      Required for official customs export clearance and CGX Buyer Protection.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] px-3 py-2 text-[11px] text-[#475569]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#0B43A8]" />
                <span>Encrypted &amp; editable anytime under Account Menu → Settings.</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB]">
          <Loader2 className="h-7 w-7 animate-spin text-[#0B43A8]" />
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
