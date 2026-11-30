"use client";

import { useState, useMemo, useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { Globe, Trophy, TrendingUp, BarChart3, Info } from "lucide-react";
import type { DisplayCurrency, MarketBenchmarkEntry } from "@cgx/shared";
import { useCurrency, formatAmountInCurrency } from "@/hooks/useCurrency";
import {
  QUALITY_TIERS,
  type QualityTier,
  type TreatmentMode,
} from "@/features/market-overview/data/market-data";

interface CountryMarketProfile {
  code: string;
  name: string;
  hub: string;
  localCurrency: DisplayCurrency;
  isSource: boolean;
  channelType: string;
  basePremium: number;
  varietyMultipliers: Record<string, number>;
  largeStoneBonus?: number;
}

const COUNTRY_MARKET_PROFILES: CountryMarketProfile[] = [
  {
    code: "LK",
    name: "Sri Lanka",
    hub: "Ratnapura / Beruwala",
    localCurrency: "LKR",
    isSource: true,
    channelType: "Source Bourse Baseline",
    basePremium: 1.0,
    varietyMultipliers: {},
  },
  {
    code: "CH",
    name: "Switzerland",
    hub: "Geneva / Zurich",
    localCurrency: "CHF",
    isSource: false,
    channelType: "Vault & Auction Premium",
    basePremium: 1.26,
    varietyMultipliers: {
      "blue-sapphire": 1.42,
      padparadscha: 1.38,
      alexandrite: 1.4,
      "ceylon-ruby": 1.34,
    },
    largeStoneBonus: 0.06,
  },
  {
    code: "JP",
    name: "Japan",
    hub: "Tokyo (Okachimachi)",
    localCurrency: "JPY",
    isSource: false,
    channelType: "Connoisseur Collector",
    basePremium: 1.28,
    varietyMultipliers: {
      padparadscha: 1.46,
      alexandrite: 1.44,
      "cats-eye": 1.36,
      "blue-sapphire": 1.35,
    },
  },
  {
    code: "AE",
    name: "UAE & GCC",
    hub: "Dubai (DMCC) / Riyadh",
    localCurrency: "AED",
    isSource: false,
    channelType: "Luxury Suites & Royal",
    basePremium: 1.28,
    varietyMultipliers: {
      "blue-sapphire": 1.36,
      "yellow-sapphire": 1.32,
      alexandrite: 1.35,
      "ceylon-ruby": 1.33,
    },
    largeStoneBonus: 0.05,
  },
  {
    code: "US",
    name: "United States",
    hub: "New York / Los Angeles",
    localCurrency: "USD",
    isSource: false,
    channelType: "Ethical Bridal & Retail",
    basePremium: 1.25,
    varietyMultipliers: {
      "blue-sapphire": 1.32,
      padparadscha: 1.34,
      "vivid-spinel": 1.33,
      "blue-moonstone": 1.38,
    },
  },
  {
    code: "GB",
    name: "UK & Europe",
    hub: "London / Paris",
    localCurrency: "GBP",
    isSource: false,
    channelType: "Heritage Fine Jewelry",
    basePremium: 1.24,
    varietyMultipliers: {
      "blue-sapphire": 1.31,
      padparadscha: 1.32,
      "blue-moonstone": 1.34,
    },
  },
  {
    code: "HK",
    name: "Hong Kong",
    hub: "Hong Kong / Shenzhen",
    localCurrency: "HKD",
    isSource: false,
    channelType: "East Asia Auctions",
    basePremium: 1.22,
    varietyMultipliers: {
      "ceylon-ruby": 1.36,
      "blue-sapphire": 1.29,
      "vivid-spinel": 1.31,
    },
  },
  {
    code: "IN",
    name: "India",
    hub: "Mumbai / Jaipur",
    localCurrency: "INR",
    isSource: false,
    channelType: "Jyotish & Bridal Trade",
    basePremium: 1.14,
    varietyMultipliers: {
      "yellow-sapphire": 1.38,
      "cats-eye": 1.34,
      "blue-sapphire": 1.18,
    },
  },
  {
    code: "TH",
    name: "Thailand",
    hub: "Bangkok (Silom)",
    localCurrency: "THB",
    isSource: false,
    channelType: "Fast Wholesale Hub",
    basePremium: 1.09,
    varietyMultipliers: {
      "ceylon-ruby": 1.12,
      "vivid-spinel": 1.11,
    },
  },
];

const CARAT_PRESETS = [1.5, 3.0, 5.0, 8.0];
const emptySubscribe = () => () => {};

function getCaratFactor(ct: number): number {
  if (ct < 1) return 0.45;
  if (ct < 2) return 0.65;
  if (ct < 3) return 1.0;
  if (ct < 5) return 1.55;
  if (ct < 8) return 2.3;
  return 2.9;
}

function formatCompactVal(value: number, symbol: string): string {
  if (value >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${symbol}${(value / 1_000).toFixed(0)}k`;
  return `${symbol}${value}`;
}

export function CountryValueAnalyzer({
  benchmarks,
}: {
  benchmarks: MarketBenchmarkEntry[];
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { currency, meta, rates, activeRate, formatPrice } = useCurrency();

  const [varietyId, setVarietyId] = useState<string>(benchmarks[0]?.id ?? "blue-sapphire");
  const [caratInput, setCaratInput] = useState<string>("3.00");
  const [treatment, setTreatment] = useState<TreatmentMode>("unheated");
  const [grade, setGrade] = useState<QualityTier>("AAA");

  const activeGem = useMemo(
    () => benchmarks.find((b) => b.id === varietyId) ?? benchmarks[0],
    [benchmarks, varietyId]
  );

  const effectiveTreatment: TreatmentMode =
    activeGem?.heatedPerCtUsd === null ? "unheated" : treatment;

  const parsedCarat = useMemo(() => {
    const n = Number(caratInput);
    if (!Number.isFinite(n) || n <= 0) return 1;
    return Math.min(50, n);
  }, [caratInput]);

  const analysisRows = useMemo(() => {
    if (!activeGem) return [];
    const baseBand =
      effectiveTreatment === "heated" && activeGem.heatedPerCtUsd
        ? activeGem.heatedPerCtUsd
        : activeGem.unheatedPerCtUsd;
    const weightFactor = getCaratFactor(parsedCarat);
    const tierFactor = QUALITY_TIERS.find((t) => t.key === grade)?.multiplier ?? 1;

    // Sri Lanka source desk total stone median value in USD
    const sriLankaTotalUsd = Math.round(baseBand.median * weightFactor * tierFactor * parsedCarat);

    const rows = COUNTRY_MARKET_PROFILES.map((profile) => {
      const varietyMult = profile.varietyMultipliers[activeGem.id] ?? profile.basePremium;
      const largeBonus =
        !profile.isSource && parsedCarat >= 4 && profile.largeStoneBonus
          ? profile.largeStoneBonus
          : 0;
      const finalMult = profile.isSource ? 1.0 : varietyMult + largeBonus;

      const totalUsd = Math.round(sriLankaTotalUsd * finalMult);
      const perCtUsd = Math.round(totalUsd / parsedCarat);
      const spreadPct = Math.round((finalMult - 1) * 100);

      return {
        ...profile,
        totalUsd,
        perCtUsd,
        totalInActiveCurrency: Math.round(totalUsd * activeRate),
        spreadPct,
      };
    });

    return rows.sort((a, b) => b.totalUsd - a.totalUsd);
  }, [activeGem, effectiveTreatment, parsedCarat, grade, activeRate]);

  const topExportMarket = analysisRows[0];
  const sriLankaRow = analysisRows.find((r) => r.isSource);
  const globalAvgExportUsd = useMemo(() => {
    const exportsOnly = analysisRows.filter((r) => !r.isSource);
    if (exportsOnly.length === 0) return 0;
    const sum = exportsOnly.reduce((acc, r) => acc + r.totalUsd, 0);
    return Math.round(sum / exportsOnly.length);
  }, [analysisRows]);

  if (!activeGem) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-white shadow-md">
      {/* Header + Interactive Stone Configuration Controls */}
      <div className="border-b border-[#EDF1F7] bg-gradient-to-r from-[#040F21] via-[#071B38] to-[#040F21] p-5 sm:p-6 text-white">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
              <BarChart3 className="h-3.5 w-3.5 text-[#16C784]" />
              Cross-Country Market Value Analyzer ·{" "}
              <span className="tracking-normal font-medium text-[#F6E299]">
                රටවල් අනුව Ceylon මැණික් වටිනාකම් විශ්ලේෂණය
              </span>
            </p>
            <h2 className="font-serif-luxury mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              Compare One Ceylon Gem&apos;s Value Across 9 Global Markets
            </h2>
            <p className="mt-1 text-xs text-[#B8D5F5] sm:text-sm">
              Enter your stone&apos;s variety, carat weight, and grade to analyze its estimated
              market value in Sri Lanka vs. top international export destinations.
            </p>
          </div>
          <span
            suppressHydrationWarning
            className="self-start rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3.5 py-1 cgx-numeric text-xs font-bold text-[#F6E299]"
          >
            Display Currency: {currency}
          </span>
        </div>

        {/* Stone Input Bar */}
        <div className="mt-5 grid gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-12">
          {/* Variety */}
          <div className="lg:col-span-4">
            <label
              htmlFor="analyzer-variety"
              className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#B8D5F5]"
            >
              Ceylon Gem Variety
            </label>
            <select
              id="analyzer-variety"
              value={varietyId}
              onChange={(e) => setVarietyId(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/20 bg-[#040F21] px-3 text-xs font-bold text-white focus:border-[#D4AF37] focus:outline-none"
            >
              {benchmarks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.variety}
                </option>
              ))}
            </select>
          </div>

          {/* Carat Weight */}
          <div className="lg:col-span-3">
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="analyzer-carat"
                className="text-[10px] font-bold uppercase tracking-wider text-[#B8D5F5]"
              >
                Carat Weight
              </label>
              <div className="flex gap-1">
                {CARAT_PRESETS.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => setCaratInput(ct.toFixed(1))}
                    className="rounded bg-white/10 px-1.5 py-0.5 cgx-numeric text-[10px] font-bold text-[#E8CC6E] hover:bg-[#D4AF37] hover:text-[#071B38] transition-colors"
                  >
                    {ct}ct
                  </button>
                ))}
              </div>
            </div>
            <input
              id="analyzer-carat"
              type="number"
              min={0.3}
              max={50}
              step={0.1}
              value={caratInput}
              onChange={(e) => setCaratInput(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/20 bg-[#040F21] px-3 cgx-numeric text-sm font-bold text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {/* Treatment */}
          <div className="lg:col-span-3">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#B8D5F5]">
              Treatment
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setTreatment("unheated")}
                className={`h-10 rounded-xl text-xs font-bold transition-all ${
                  effectiveTreatment === "unheated"
                    ? "bg-[#D4AF37] text-[#071B38]"
                    : "border border-white/15 bg-[#040F21]/70 text-[#CBD9EE] hover:text-white"
                }`}
              >
                Unheated
              </button>
              <button
                type="button"
                disabled={activeGem.heatedPerCtUsd === null}
                onClick={() => setTreatment("heated")}
                className={`h-10 rounded-xl text-xs font-bold transition-all ${
                  activeGem.heatedPerCtUsd === null
                    ? "cursor-not-allowed border border-white/10 bg-[#040F21]/40 text-white/35"
                    : effectiveTreatment === "heated"
                      ? "bg-[#2878DB] text-white"
                      : "border border-white/15 bg-[#040F21]/70 text-[#CBD9EE] hover:text-white"
                }`}
              >
                {activeGem.heatedPerCtUsd === null ? "No-Heat" : "Heated"}
              </button>
            </div>
          </div>

          {/* Grade */}
          <div className="lg:col-span-2">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#B8D5F5]">
              Grade
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(["AAA", "AA", "A"] as QualityTier[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGrade(t)}
                  className={`h-10 rounded-xl text-xs font-bold transition-all ${
                    grade === t
                      ? "bg-[#16C784] text-[#040F21]"
                      : "border border-white/15 bg-[#040F21]/70 text-[#CBD9EE] hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Instant Summary Highlight Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {topExportMarket && (
            <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/12 p-4">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F6E299]">
                <Trophy className="h-3.5 w-3.5 text-[#D4AF37]" />
                Highest Value Export Market
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="font-serif-luxury text-lg font-bold text-white">
                  {topExportMarket.name}
                </p>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#16C784] px-2 py-0.5 cgx-numeric text-[11px] font-extrabold text-[#040F21]">
                  <TrendingUp className="h-3 w-3" />+{topExportMarket.spreadPct}%
                </span>
              </div>
              <p suppressHydrationWarning className="mt-1 cgx-numeric text-sm font-bold text-[#F6E299]">
                {formatPrice(topExportMarket.totalUsd)}{" "}
                <span className="text-[11px] font-normal text-[#CBD9EE]">
                  ({formatAmountInCurrency(topExportMarket.totalUsd, topExportMarket.localCurrency, rates)})
                </span>
              </p>
            </div>
          )}

          {sriLankaRow && (
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9BB2D1]">
                Sri Lanka Source Bourse (Baseline)
              </p>
              <p className="font-serif-luxury mt-1 text-lg font-bold text-white">
                Ratnapura / Beruwala
              </p>
              <p suppressHydrationWarning className="mt-1 cgx-numeric text-sm font-bold text-[#93C5FD]">
                {formatPrice(sriLankaRow.totalUsd)}{" "}
                <span className="text-[11px] font-normal text-[#9BB2D1]">
                  ({formatPrice(sriLankaRow.perCtUsd)}/ct)
                </span>
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4">
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#9BB2D1]">
              <Globe className="h-3 w-3 text-[#16C784]" />
              Global Export Average (8 Markets)
            </p>
            <p className="font-serif-luxury mt-1 text-lg font-bold text-white">
              {parsedCarat.toFixed(2)} ct {activeGem.variety.split(" ").slice(0, 2).join(" ")}
            </p>
            <p suppressHydrationWarning className="mt-1 cgx-numeric text-sm font-bold text-[#16C784]">
              {formatPrice(globalAvgExportUsd)} avg. export value
            </p>
          </div>
        </div>
      </div>

      {/* 2-Column Side-by-Side Visual Bar Chart + Detailed Local Currency Matrix */}
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12 lg:items-start">
        {/* Left 6 Cols: Recharts Horizontal Bar Chart */}
        <div className="lg:col-span-6 rounded-2xl border border-[#EDF1F7] bg-[#F8FAFD] p-4">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#071B38]">
                Estimated Stone Value Comparison ({currency})
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Gold = Top Export Market · Navy = Global Markets · Emerald = Sri Lanka Source
              </p>
            </div>
          </div>

          <div className="h-[360px] w-full">
            {isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analysisRows}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F2" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E2E8F2" }}
                    tickLine={false}
                    tickFormatter={(v: number) => formatCompactVal(v, meta.symbol)}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tick={{ fontSize: 11, fill: "#071B38", fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#040F21",
                      border: "1px solid rgba(212, 175, 55, 0.45)",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "#E8CC6E", fontWeight: 700, marginBottom: "4px" }}
                    formatter={(value) => {
                      const num = typeof value === "number" ? value : Number(value ?? 0);
                      return [
                        `${meta.symbol} ${num.toLocaleString("en-US")} (${currency})`,
                        "Est. Market Value",
                      ];
                    }}
                  />
                  <Bar dataKey="totalInActiveCurrency" radius={[0, 8, 8, 0]} barSize={22}>
                    {analysisRows.map((entry, idx) => (
                      <Cell
                        key={entry.code}
                        fill={
                          entry.isSource
                            ? "#087A60"
                            : idx === 0
                              ? "#D4AF37"
                              : idx <= 2
                                ? "#0B43A8"
                                : "#3B6CB7"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                Loading Cross-Country Market Value Chart...
              </div>
            )}
          </div>
        </div>

        {/* Right 6 Cols: Country Value Breakdown Table (Local Currency + Active Currency + Spread %) */}
        <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#EDF1F7] bg-[#F8F9FC] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pl-4 pr-2">Country &amp; Channel</th>
                  <th className="px-2 py-3 text-right">Local Market Value</th>
                  <th suppressHydrationWarning className="px-2 py-3 text-right">
                    In {currency}
                  </th>
                  <th className="py-3 pl-2 pr-4 text-right">vs. LK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F7]">
                {analysisRows.map((row, idx) => (
                  <tr
                    key={row.code}
                    className={
                      idx === 0
                        ? "bg-[#FFFBEB]/80"
                        : row.isSource
                          ? "bg-[#ECFDF5]/70"
                          : "hover:bg-[#F8FAFD]"
                    }
                  >
                    <td className="py-2.5 pl-4 pr-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-6 w-7 shrink-0 items-center justify-center rounded cgx-numeric text-[10px] font-extrabold ${
                            idx === 0
                              ? "bg-[#D4AF37] text-[#071B38]"
                              : row.isSource
                                ? "bg-[#087A60] text-white"
                                : "bg-[#071B38] text-[#E8CC6E]"
                          }`}
                        >
                          {row.code}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-[#071B38] truncate">
                            {row.name}
                            {idx === 0 && (
                              <span className="ml-1.5 rounded bg-[#D4AF37]/25 px-1.5 py-0.5 text-[9px] font-extrabold text-[#926B07]">
                                #1 TOP
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-[#64748B] truncate">{row.channelType}</p>
                        </div>
                      </div>
                    </td>

                    <td
                      suppressHydrationWarning
                      className="px-2 py-2.5 text-right cgx-numeric font-bold text-[#071B38] whitespace-nowrap"
                    >
                      {formatAmountInCurrency(row.totalUsd, row.localCurrency, rates)}
                      <span className="block text-[9px] font-medium text-[#64748B]">
                        {row.localCurrency}
                      </span>
                    </td>

                    <td
                      suppressHydrationWarning
                      className="px-2 py-2.5 text-right cgx-numeric font-semibold text-[#0B43A8] whitespace-nowrap"
                    >
                      {formatPrice(row.totalUsd)}
                    </td>

                    <td className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">
                      {row.isSource ? (
                        <span className="rounded-full bg-[#087A60]/15 px-2 py-0.5 text-[10px] font-bold text-[#087A60]">
                          Source
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#16C784]/15 px-2 py-0.5 cgx-numeric text-[10px] font-bold text-[#087A60]">
                          +{row.spreadPct}%
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Methodology Note */}
      <div className="border-t border-[#EDF1F7] bg-[#F8FAFD] px-5 py-3 text-[11px] text-[#64748B] flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#0B43A8]" />
        Export spreads reflect typical international retail/collector premiums, customs/lab
        positioning, and regional demand over Ratnapura &amp; Beruwala source bourse pricing.
      </div>
    </section>
  );
}
