"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Globe2, TrendingUp, Flame, ArrowUpRight, Sparkles } from "lucide-react";
import type { CountryGemDemand } from "@cgx/shared";
import { useCurrency } from "@/hooks/useCurrency";

const VARIETY_FILTERS = [
  "All Varieties",
  "Blue Sapphire",
  "Padparadscha",
  "Ruby",
  "Alexandrite",
  "Yellow Sapphire",
  "Cat's Eye",
  "Spinel",
] as const;

export function CountryDemandTracker({ countries }: { countries: CountryGemDemand[] }) {
  const { currency, formatPrice } = useCurrency();
  const [selectedVariety, setSelectedVariety] = useState<string>("All Varieties");

  const filteredCountries = useMemo(() => {
    if (selectedVariety === "All Varieties") return countries;
    const q = selectedVariety.toLowerCase();
    return countries.filter((c) =>
      c.topVarieties.some((v) => v.toLowerCase().includes(q))
    );
  }, [countries, selectedVariety]);

  return (
    <section className="rounded-3xl border border-[#E2E8F2] bg-white p-5 sm:p-6 shadow-sm">
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-[#EDF1F7] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
            <Globe2 className="h-3.5 w-3.5 text-[#D4AF37]" />
            Global Buyer Demand Heatmap ·{" "}
            <span className="tracking-normal font-medium text-[#087A60]">
              රටවල් අනුව වර්තමාන මැණික් ඉල්ලුම
            </span>
          </p>
          <h2 className="font-serif-luxury mt-1 text-2xl font-bold text-[#071B38]">
            Live Ceylon Gem Demand by Country
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Filter by gemstone variety to see which international markets are actively buying right
            now, their preferred carat sizes, and typical buyer budgets ({currency}).
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#D4AF37]/40 bg-[#FEF9E7] px-3 py-1 text-xs font-bold text-[#926B07]">
          <Flame className="h-3.5 w-3.5 text-[#EA3943]" />
          Tracking {filteredCountries.length} Major Export Corridors
        </span>
      </div>

      {/* Variety Filter Pills */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {VARIETY_FILTERS.map((variety) => {
          const active = variety === selectedVariety;
          return (
            <button
              key={variety}
              type="button"
              onClick={() => setSelectedVariety(variety)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? "bg-[#071B38] text-[#E8CC6E] shadow-xs"
                  : "bg-[#F1F5FA] text-[#475569] hover:bg-[#E2E8F2] hover:text-[#071B38]"
              }`}
            >
              {variety}
            </button>
          );
        })}
      </div>

      {/* Country Demand Cards Grid */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredCountries.map((country) => (
          <article
            key={country.countryCode}
            className="flex flex-col justify-between rounded-2xl border border-[#E2E8F2] bg-[#F8FAFD] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:bg-white hover:shadow-lg"
          >
            <div className="space-y-3.5">
              {/* Top Row: Country Badge + Name + Demand Status */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#071B38] cgx-numeric text-xs font-extrabold text-[#E8CC6E] ring-1 ring-[#D4AF37]/40">
                    {country.countryCode}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[#071B38]">
                      {country.countryName}
                    </h3>
                    <p className="truncate text-[11px] text-[#64748B]">{country.tradingHub}</p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    country.status === "Surging"
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : country.status === "High"
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : "bg-[#DCFCE7] text-[#166534]"
                  }`}
                >
                  {country.status}
                </span>
              </div>

              {/* Demand Score Meter + 30D Growth */}
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#475569]">
                    Demand Index:{" "}
                    <strong className="cgx-numeric text-[#071B38]">{country.demandScore}/100</strong>
                  </span>
                  <span className="inline-flex items-center gap-0.5 cgx-numeric font-bold text-[#087A60]">
                    <TrendingUp className="h-3 w-3" />+{country.growth30dPct.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F2]">
                  <div
                    className={`h-full rounded-full ${
                      country.demandScore >= 93
                        ? "bg-gradient-to-r from-[#D4AF37] to-[#EA3943]"
                        : country.demandScore >= 88
                          ? "bg-gradient-to-r from-[#0B43A8] to-[#D4AF37]"
                          : "bg-gradient-to-r from-[#0B43A8] to-[#16C784]"
                    }`}
                    style={{ width: `${country.demandScore}%` }}
                  />
                </div>
              </div>

              {/* Top Demanded Varieties (Clickable to Marketplace) */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Most Wanted Right Now
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {country.topVarieties.map((v) => (
                    <Link
                      key={`${country.countryCode}-${v}`}
                      href={`/marketplace?q=${encodeURIComponent(v)}`}
                      className="inline-flex items-center gap-0.5 rounded-md border border-[#E2E8F2] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0B43A8] hover:border-[#0B43A8] hover:bg-[#0B43A8] hover:text-white transition-colors"
                    >
                      <Sparkles className="h-2.5 w-2.5 text-[#D4AF37]" />
                      {v}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Preferred Carat & Budget Range */}
              <div className="rounded-xl border border-[#EDF1F7] bg-white p-2.5 text-[11px] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">Preferred Size</span>
                  <span className="cgx-numeric font-bold text-[#071B38]">
                    {country.preferredCarat}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">Buyer Ticket</span>
                  <span
                    suppressHydrationWarning
                    className="cgx-numeric font-bold text-[#087A60]"
                  >
                    {formatPrice(country.typicalBudgetUsd.min)} –{" "}
                    {formatPrice(country.typicalBudgetUsd.max)}
                  </span>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-[#475569]">
                {country.marketInsight}
              </p>
            </div>

            <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E8F2] pt-2.5 text-[10px]">
              <span className="truncate font-semibold text-[#64748B]">{country.buyerProfile}</span>
              <Link
                href={`/marketplace?q=${encodeURIComponent(country.topVarieties[0] ?? "Sapphire")}`}
                className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#0B43A8] hover:underline"
              >
                Supply
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
