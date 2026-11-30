import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  BadgeCheck,
  Building2,
  Globe,
  Radio,
  ArrowRight,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DealersDirectory } from "@/features/dealers/components/DealersDirectory";
import { DEALER_KYB_STEPS, VERIFIED_DEALERS } from "@/features/dealers/data/dealers";

export const metadata: Metadata = {
  title: "Verified Sri Lankan Gem Dealers & NGJA Export Houses | CGX",
  description:
    "Trade directly with KYB-verified, NGJA-licensed Sri Lankan gem houses across Ratnapura, Beruwala (China Fort), Colombo, Elahera, and Balangoda — backed by escrow and live video showrooms.",
};

export default function DealersPage() {
  const totalTrades = VERIFIED_DEALERS.reduce((sum, d) => sum + d.completedTrades, 0);
  const liveShowrooms = VERIFIED_DEALERS.filter((d) => Boolean(d.liveStreamId)).length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ═══════════════════ 1. MIDNIGHT SAPPHIRE DEALERS HEADER ═══════════════════ */}
      <section className="relative overflow-hidden bg-[#040F21] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold text-[#F6E299]">
                <BadgeCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                KYB &amp; NGJA Verified Merchant Registry
              </div>

              <h1 className="cgx-heading-xl mt-4 text-white">
                Verified Sri Lankan{" "}
                <span className="bg-gradient-to-r from-[#FFF0B3] via-[#E8CC6E] to-[#CFE4FF] bg-clip-text text-transparent">
                  Gem Houses &amp; Exporters
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#CBD9EE] sm:text-base">
                Connect directly with licensed family-run vaults, Ratnapura mine owners, and China
                Fort master lapidaries. Every dealer on CGX passes strict NGJA license checks,
                physical studio audits, and escrow settlement standards.
              </p>
            </div>

            {/* Exchange Trust KPIs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-[430px] shrink-0">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
                <p className="cgx-numeric text-2xl font-bold text-[#E8CC6E]">
                  {VERIFIED_DEALERS.length}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#B8D5F5]">Verified Houses</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
                <p className="cgx-numeric text-2xl font-bold text-[#16C784]">
                  {totalTrades.toLocaleString()}+
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#B8D5F5]">Completed Trades</p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl border border-[#EA3943]/35 bg-[#EA3943]/10 p-4 backdrop-blur-md">
                <p className="inline-flex items-center gap-1.5 cgx-numeric text-2xl font-bold text-white">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#EA3943]" />
                  {liveShowrooms}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#FFB4B8]">Live Showrooms</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 2. INTERACTIVE DEALERS DIRECTORY ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <DealersDirectory />
      </section>

      {/* ═══════════════════ 3. HOW CGX VERIFIES EVERY DEALER (KYB + NGJA) ═══════════════════ */}
      <section className="border-t border-[#E2E8F2] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
              <ShieldCheck className="h-4 w-4 text-[#16C784]" />
              Zero-Trust Institutional Onboarding
            </p>
            <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
              How Every CGX Dealer Earns the Verified Crest
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              Unlike open classified sites, no anonymous account can list stones on CGX. Every
              merchant completes a 4-stage Sri Lankan regulatory and gemological audit.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DEALER_KYB_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E2E8F2] bg-[#F8F9FC] p-6 transition-all hover:border-[#D4AF37]/60 hover:bg-white hover:shadow-md"
              >
                <span className="cgx-numeric inline-flex rounded-lg bg-[#071B38] px-2.5 py-1 text-xs font-bold text-[#E8CC6E]">
                  STEP {item.step}
                </span>
                <h3 className="font-serif-luxury mt-4 text-lg font-bold text-[#071B38]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 4. DEALER ONBOARDING CTA BANNER ═══════════════════ */}
      <section className="bg-[#040F21] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#071B38] via-[#08224A] to-[#071B38] p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                <Building2 className="h-4 w-4" />
                For Licensed Sri Lankan Gem Businesses
              </div>
              <h2 className="font-serif-luxury text-2xl font-bold text-white sm:text-3xl">
                Open Your Verified Showroom on Ceylon Gem Exchange
              </h2>
              <p className="text-sm leading-relaxed text-[#CBD9EE]">
                Reach verified buyers in Switzerland, Japan, USA, UAE, and Hong Kong with live
                video showrooms, multi-currency pricing, and escrow-protected global payouts.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#93C5FD]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#16C784]" />
                  Escrow-Protected Settlements
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 text-[#EA3943]" />
                  Live Video Auction Desk
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#E8CC6E]" />
                  16 Global Currencies
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/register">
                <Button
                  size="lg"
                  className="h-12 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-7 text-sm font-bold text-[#071B38] shadow-xl hover:opacity-95"
                >
                  Apply as Verified Dealer
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auctions">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/30 bg-white/5 px-6 text-sm font-semibold text-white hover:border-[#D4AF37]/70 hover:bg-white/10 hover:text-white"
                >
                  Watch Live Desks
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
