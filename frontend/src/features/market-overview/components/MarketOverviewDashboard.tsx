"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Activity,
  ShieldCheck,
  Globe,
  MapPin,
  Calendar,
  ArrowRight,
  Radio,
  Sparkles,
  CheckCircle2,
  Layers,
  Database,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/useCurrency";
import { CURRENCY_CATALOG } from "@cgx/shared";
import { MarketPriceChart } from "@/features/market-overview/components/MarketPriceChart";
import { ValuationEstimator } from "@/features/market-overview/components/ValuationEstimator";
import { CountryDemandTracker } from "@/features/market-overview/components/CountryDemandTracker";
import { CountryValueAnalyzer } from "@/features/market-overview/components/CountryValueAnalyzer";
import { GlobalOriginComparison } from "@/features/market-overview/components/GlobalOriginComparison";
import { useMarketOverview } from "@/features/market-overview/hooks/useMarketOverview";
import {
  WEIGHT_BRACKETS,
  QUALITY_TIERS,
  VERIFIED_RECENT_TRADES,
  REGIONAL_HUB_PULSE,
  GLOBAL_GEM_SHOWS,
  KEY_BUYER_CURRENCIES,
  type TreatmentMode,
  type WeightBracket,
  type QualityTier,
} from "@/features/market-overview/data/market-data";

export function MarketOverviewDashboard() {
  const {
    currency,
    setCurrency,
    rates,
    activeRate,
    lkrRate,
    meta,
    source,
    formatPrice,
  } = useCurrency();
  const { snapshot, isLiveBackend } = useMarketOverview();

  const [treatment, setTreatment] = useState<TreatmentMode>("unheated");
  const [weightBracket, setWeightBracket] = useState<WeightBracket>("2-3ct");
  const [qualityTier, setQualityTier] = useState<QualityTier>("AAA");

  const activeWeightMult =
    WEIGHT_BRACKETS.find((w) => w.key === weightBracket)?.multiplier ?? 1;
  const activeTierMult =
    QUALITY_TIERS.find((t) => t.key === qualityTier)?.multiplier ?? 1;
  const combinedMult = activeWeightMult * activeTierMult;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ═══════════════════ 1. MIDNIGHT SAPPHIRE EXCHANGE HEADER + 4 KPI CARDS ═══════════════════ */}
      <section className="relative overflow-hidden bg-[#040F21] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold text-[#F6E299]">
                <Activity className="h-3.5 w-3.5 text-[#16C784]" />
                <span suppressHydrationWarning>
                  {isLiveBackend ? "CGX Live API Feed" : "CGX Market Intelligence Desk"}
                </span>
                <span className="h-3 w-px bg-white/25" />
                <span className="tracking-normal text-[#E8CC6E]">
                  ශ්‍රී ලංකා හා ගෝලීය මැණික් වෙළඳපොළ
                </span>
              </div>

              <h1 className="cgx-heading-xl mt-4 text-white">
                Ceylon Gem{" "}
                <span className="bg-gradient-to-r from-[#FFF0B3] via-[#E8CC6E] to-[#CFE4FF] bg-clip-text text-transparent">
                  Market Overview
                </span>
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#CBD9EE] sm:text-base">
                Real-world per-carat benchmark price bands segmented by treatment, carat jump, and
                quality tier — calibrated with Ratnapura &amp; China Fort verified desk trades in 16
                global currencies.
              </p>
            </div>

            {/* Live FX Status Pill */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#E8CC6E]">
                  <span className="h-2 w-2 rounded-full bg-[#16C784]" />
                  <span suppressHydrationWarning>
                    {source === "live" ? "Live FX Active" : "Reference FX"}
                  </span>
                </div>
                <p
                  suppressHydrationWarning
                  className="mt-0.5 cgx-numeric text-xs font-bold text-white"
                >
                  {currency === "USD"
                    ? `1 USD = Rs. ${lkrRate.toFixed(2)} LKR`
                    : `1 USD = ${meta.symbol} ${activeRate.toFixed(2)} ${currency}`}
                </p>
              </div>

              <Link href="/auctions">
                <Button className="h-12 bg-[#EA3943] px-5 text-xs font-bold text-white shadow-lg hover:bg-[#DC2626]">
                  <Radio className="h-4 w-4" />
                  Live Trading Rooms
                </Button>
              </Link>
            </div>
          </div>

          {/* 4 Institutional Market Pulse KPI Cards */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                Active Certified Vault
              </p>
              <p
                suppressHydrationWarning
                className="cgx-numeric mt-1.5 text-2xl font-bold text-[#E8CC6E]"
              >
                {formatPrice(snapshot.kpis.activeVaultValueUsd)}
              </p>
              <p className="mt-1 text-xs text-[#16C784] font-semibold">
                +{snapshot.kpis.activeVaultGrowthPct}% new GIA/GRS lots (30d)
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                30D Verified Trade Volume
              </p>
              <p
                suppressHydrationWarning
                className="cgx-numeric mt-1.5 text-2xl font-bold text-white"
              >
                {formatPrice(snapshot.kpis.volume30dUsd)}
              </p>
              <p className="mt-1 text-xs text-[#16C784] font-semibold">
                {snapshot.kpis.settledDeals30d} escrow-settled deals
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                Avg. Buyer Offer Strength
              </p>
              <p className="cgx-numeric mt-1.5 text-2xl font-bold text-[#16C784]">
                {snapshot.kpis.avgBuyerOfferRatioPct}%
              </p>
              <p className="mt-1 text-xs text-[#B8D5F5]">of Seller Ask on Direct Trades</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                Most Demanded Origin
              </p>
              <p className="font-serif-luxury mt-1.5 text-2xl font-bold text-white">
                {snapshot.kpis.topOriginName}
              </p>
              <p className="mt-1 text-xs text-[#E8CC6E]">{snapshot.kpis.topOriginLead}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ MAIN DASHBOARD CONTENT ═══════════════════ */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* ═══════════════════ 2. PER-CARAT BENCHMARK PRICE MATRIX ═══════════════════ */}
        <section className="overflow-hidden rounded-3xl border border-[#E2E8F2] bg-white shadow-sm">
          {/* Matrix Header & Controls */}
          <div className="border-b border-[#EDF1F7] bg-[#F8FAFD] p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                  CGX Per-Carat Benchmark Matrix (GemGuide Format)
                </p>
                <h2 className="font-serif-luxury mt-1 text-2xl font-bold text-[#071B38]">
                  Indicative Ceylon Per-Carat Price Bands
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Real gem prices depend on treatment, carat jump, and clarity — toggle parameters
                  below to inspect accurate per-carat ranges.
                </p>
              </div>

              {/* Treatment Toggle: Unheated vs Heated */}
              <div className="inline-flex rounded-xl border border-[#CBD5E1] bg-white p-1 self-start">
                <button
                  type="button"
                  onClick={() => setTreatment("unheated")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                    treatment === "unheated"
                      ? "bg-[#071B38] text-[#E8CC6E] shadow-xs"
                      : "text-[#64748B] hover:text-[#071B38]"
                  }`}
                >
                  Unheated (Natural)
                </button>
                <button
                  type="button"
                  onClick={() => setTreatment("heated")}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                    treatment === "heated"
                      ? "bg-[#0B43A8] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#071B38]"
                  }`}
                >
                  Heated (Thermal)
                </button>
              </div>
            </div>

            {/* Secondary Controls: Carat Weight Bracket + Quality Tier */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F2] pt-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Carat Size:
                </span>
                {WEIGHT_BRACKETS.map((w) => {
                  const active = w.key === weightBracket;
                  return (
                    <button
                      key={w.key}
                      type="button"
                      onClick={() => setWeightBracket(w.key)}
                      className={`rounded-full px-3 py-1 cgx-numeric text-xs font-bold transition-all ${
                        active
                          ? "bg-[#0B43A8] text-white shadow-xs"
                          : "bg-white border border-[#CBD5E1] text-[#334766] hover:border-[#0B43A8]"
                      }`}
                    >
                      {w.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Grade:
                </span>
                {QUALITY_TIERS.map((tier) => {
                  const active = tier.key === qualityTier;
                  return (
                    <button
                      key={tier.key}
                      type="button"
                      onClick={() => setQualityTier(tier.key)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                        active
                          ? "bg-[#D4AF37] text-[#071B38] shadow-xs"
                          : "bg-white border border-[#CBD5E1] text-[#334766] hover:border-[#D4AF37]"
                      }`}
                    >
                      {tier.key}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Responsive Institutional Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left">
              <thead>
                <tr className="border-b border-[#EDF1F7] bg-[#F8F9FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 pl-6 pr-3">Ceylon Variety &amp; Origin</th>
                  <th suppressHydrationWarning className="px-3 py-3.5 text-right">
                    Low / ct ({currency})
                  </th>
                  <th suppressHydrationWarning className="px-3 py-3.5 text-right">
                    Median / ct ({currency})
                  </th>
                  <th suppressHydrationWarning className="px-3 py-3.5 text-right">
                    High / ct ({currency})
                  </th>
                  <th className="px-3 py-3.5 text-right">30D Trend</th>
                  <th className="px-3 py-3.5 text-center">Demand</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Vault</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F7] text-sm">
                {snapshot.benchmarks.map((item) => {
                  const isNoHeatOnly = treatment === "heated" && item.heatedPerCtUsd === null;
                  const band =
                    treatment === "heated" && item.heatedPerCtUsd
                      ? item.heatedPerCtUsd
                      : item.unheatedPerCtUsd;

                  const lowUsd = Math.round(band.low * combinedMult);
                  const medUsd = Math.round(band.median * combinedMult);
                  const highUsd = Math.round(band.high * combinedMult);

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#F8FAFD]"
                    >
                      <td className="py-4 pl-6 pr-3">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#071B38]">{item.variety}</span>
                            <span className="text-[11px] font-medium tracking-normal text-[#087A60]">
                              {item.sinhala}
                            </span>
                          </div>
                          <span className="mt-0.5 text-[11px] text-[#64748B]">
                            {item.primaryOrigin}
                            {isNoHeatOnly && " · Traded naturally unheated"}
                          </span>
                        </div>
                      </td>

                      <td
                        suppressHydrationWarning
                        className="px-3 py-4 text-right cgx-numeric text-xs font-semibold text-[#475569]"
                      >
                        {formatPrice(lowUsd)}
                      </td>

                      <td
                        suppressHydrationWarning
                        className="px-3 py-4 text-right cgx-numeric text-sm font-extrabold text-[#071B38]"
                      >
                        {formatPrice(medUsd)}
                      </td>

                      <td
                        suppressHydrationWarning
                        className="px-3 py-4 text-right cgx-numeric text-xs font-semibold text-[#0B43A8]"
                      >
                        {formatPrice(highUsd)}
                      </td>

                      <td className="px-3 py-4 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#16C784]/12 px-2.5 py-0.5 cgx-numeric text-xs font-bold text-[#087A60]">
                          <TrendingUp className="h-3 w-3" />+{item.change30dPct.toFixed(1)}%
                        </span>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            item.demandLevel === "Surging"
                              ? "bg-[#FEF3C7] text-[#92400E]"
                              : item.demandLevel === "High"
                                ? "bg-[#DBEAFE] text-[#1E40AF]"
                                : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {item.demandLevel} · {item.avgOfferRatioPct}% Ask
                        </span>
                      </td>

                      <td className="py-4 pl-3 pr-6 text-right">
                        <Link
                          href={`/marketplace?q=${encodeURIComponent(item.marketplaceQuery)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0B43A8] hover:border-[#0B43A8] hover:bg-[#0B43A8] hover:text-white transition-colors"
                        >
                          Trade
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ═══════════════════ 2B. LIVE GLOBAL GEM DEMAND BY COUNTRY ═══════════════════ */}
        <CountryDemandTracker countries={snapshot.countryDemands} />

        {/* ═══════════════════ 2C. CROSS-COUNTRY CEYLON GEM MARKET VALUE ANALYZER ═══════════════════ */}
        <CountryValueAnalyzer benchmarks={snapshot.benchmarks} />

        {/* ═══════════════════ 2D. CEYLON VS. GLOBAL ORIGINS COMPARISON ═══════════════════ */}
        <GlobalOriginComparison comparisons={snapshot.originComparisons} />

        {/* ═══════════════════ 3. RECHARTS PRICE CURVE (8 COLS) + EXPORT FX BOARD (4 COLS) ═══════════════════ */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <MarketPriceChart />
          </div>

          {/* Key Buyer Currencies Live FX Board */}
          <div className="lg:col-span-4 rounded-3xl border border-[#D4AF37]/30 bg-[#071B38] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  <Globe className="h-3.5 w-3.5" />
                  Export FX Impact Board
                </p>
                <h3 className="font-serif-luxury mt-1 text-lg font-bold text-white">
                  Global Buyer Currencies
                </h3>
              </div>
              <span
                suppressHydrationWarning
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-[#16C784]"
              >
                <RefreshCw className="h-2.5 w-2.5" />
                {source === "live" ? "Live" : "Ref"}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#9BB2D1]">
              Click any currency to switch the entire CGX Market Overview live into that export
              corridor&apos;s rate (base 1 USD).
            </p>

            <div className="mt-4 space-y-2">
              {KEY_BUYER_CURRENCIES.map((item) => {
                const catalogEntry = CURRENCY_CATALOG.find((c) => c.code === item.code);
                const rate = rates[item.code] ?? 1;
                const isSelected = currency === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setCurrency(item.code)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? "border-[#D4AF37] bg-[#D4AF37]/15"
                        : "border-white/10 bg-[#040F21]/65 hover:border-white/25"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="cgx-numeric text-xs font-bold text-[#F6E299]">
                          {item.code}
                        </span>
                        <span className="text-[11px] text-[#CBD9EE] truncate">
                          {catalogEntry?.name}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#8FA6C7]">{item.corridor}</p>
                    </div>
                    <span
                      suppressHydrationWarning
                      className="cgx-numeric shrink-0 text-xs font-bold text-white"
                    >
                      {catalogEntry?.symbol}{" "}
                      {rate >= 100 ? rate.toFixed(2) : rate.toFixed(3)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══════════════════ 4. VERIFIED RECENT TRADES TAPE (7 COLS) + REGIONAL HUB PULSE (5 COLS) ═══════════════════ */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Verified Closed Deals Tape */}
          <div className="lg:col-span-7 rounded-3xl border border-[#E2E8F2] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF1F7] pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#087A60]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Anonymized Market Tape
                </p>
                <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38] sm:text-2xl">
                  Recent Verified Closed Trades
                </h2>
              </div>
              <span className="rounded-full bg-[#F1F5FA] px-3 py-1 text-[11px] font-semibold text-[#475569]">
                Escrow-Settled Prices
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#EDF1F7]">
              {VERIFIED_RECENT_TRADES.map((trade) => (
                <div
                  key={trade.id}
                  className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#071B38]">{trade.stone}</span>
                      <span className="cgx-numeric rounded bg-[#071B38] px-2 py-0.5 text-[10px] font-bold text-[#E8CC6E]">
                        {trade.carat}
                      </span>
                      <span className="rounded bg-[#087A60]/10 px-2 py-0.5 text-[10px] font-bold text-[#087A60]">
                        {trade.treatment} · {trade.lab}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {trade.origin} · {trade.tradeType} ·{" "}
                      <span className="cgx-numeric">{trade.id}</span> · {trade.timeAgo}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p
                      suppressHydrationWarning
                      className="cgx-numeric text-sm font-extrabold text-[#071B38]"
                    >
                      {formatPrice(trade.totalUsd)}
                    </p>
                    <p
                      suppressHydrationWarning
                      className="cgx-numeric text-[11px] font-semibold text-[#0B43A8]"
                    >
                      {formatPrice(trade.pricePerCtUsd)} / ct
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sri Lankan Regional Hub Pulse */}
          <div className="lg:col-span-5 rounded-3xl border border-[#E2E8F2] bg-white p-6 shadow-sm">
            <div className="border-b border-[#EDF1F7] pb-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                Island Supply &amp; Demand Pulse
              </p>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38] sm:text-2xl">
                Sri Lankan Trading Hubs
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              {REGIONAL_HUB_PULSE.map((hub) => (
                <div
                  key={hub.hub}
                  className="rounded-2xl border border-[#EDF1F7] bg-[#F8F9FC] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: hub.accentColor }}
                        />
                        <h3 className="text-sm font-bold text-[#071B38]">{hub.hub}</h3>
                        <span className="text-[11px] font-medium tracking-normal text-[#087A60]">
                          {hub.sinhala}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B]">{hub.role}</p>
                    </div>
                    <span className="cgx-numeric rounded-full bg-[#071B38] px-2.5 py-0.5 text-[11px] font-bold text-[#E8CC6E]">
                      {hub.demandScore}/100
                    </span>
                  </div>

                  {/* Demand Meter Bar */}
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F2]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${hub.demandScore}%`, backgroundColor: hub.accentColor }}
                    />
                  </div>

                  <p className="text-[11px] font-semibold text-[#334766]">{hub.supplyStatus}</p>
                  <p className="text-xs leading-relaxed text-[#475569]">{hub.trendNote}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════ 5. VALUATION ESTIMATOR (7 COLS) + GLOBAL GEM SHOW CALENDAR (5 COLS) ═══════════════════ */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <ValuationEstimator />
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#E2E8F2] bg-white p-6 shadow-sm">
            <div className="border-b border-[#EDF1F7] pb-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                International Demand Catalysts
              </p>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38] sm:text-2xl">
                Global Gem Show Calendar
              </h2>
            </div>

            <div className="mt-4 space-y-3.5">
              {GLOBAL_GEM_SHOWS.map((show) => (
                <div
                  key={show.name}
                  className="rounded-2xl border border-[#EDF1F7] bg-[#F8F9FC] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#071B38]">{show.name}</h3>
                    <span className="shrink-0 rounded-full bg-[#FEF9E7] border border-[#D4AF37]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#926B07]">
                      {show.impact}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#0B43A8]">
                    {show.dates} · {show.city}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{show.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════ 6. 3-LAYER HYBRID METHODOLOGY TRANSPARENCY BANNER ═══════════════════ */}
        <section className="rounded-3xl border border-[#D4AF37]/30 bg-[#040F21] p-6 sm:p-8 text-white">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                <Layers className="h-4 w-4" />
                CGX 3-Layer Pricing Methodology
              </p>
              <h2 className="font-serif-luxury mt-2 text-2xl font-bold text-white">
                Built for Real Gemstones — Never Fake Stock Tickers
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD9EE]">
                Every benchmark combines verified CGX escrow-settled trades, weekly calibration by
                our Ratnapura &amp; China Fort master dealer desk, and real-time 16-currency FX
                rates.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/marketplace">
                <Button className="h-11 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-6 text-xs font-bold text-[#071B38] hover:opacity-95">
                  <Sparkles className="h-4 w-4" />
                  Browse Certified Vault
                </Button>
              </Link>
              <Link href="/dealers">
                <Button
                  variant="outline"
                  className="h-11 border-white/30 bg-white/5 px-5 text-xs font-semibold text-white hover:border-[#D4AF37]/70 hover:bg-white/10 hover:text-white"
                >
                  <ShieldCheck className="h-4 w-4 text-[#16C784]" />
                  Verified Dealers
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#16C784]" />
              <div>
                <p className="font-bold text-white">Layer 1 · Verified Platform Trades</p>
                <p className="mt-0.5 text-[#9BB2D1]">
                  Real completed Direct Trades &amp; Live Auctions feed weighted moving averages.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CC6E]" />
              <div>
                <p className="font-bold text-white">Layer 2 · Sri Lankan Dealer Panel</p>
                <p className="mt-0.5 text-[#9BB2D1]">
                  Weekly benchmark calibration from licensed Ratnapura &amp; Beruwala gem desks.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]" />
              <div>
                <p className="font-bold text-white">Layer 3 · Real-Time Global FX</p>
                <p className="mt-0.5 text-[#9BB2D1]">
                  Live 16-currency conversion across LKR, USD, CHF, JPY, THB, HKD, AED &amp; EUR.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
