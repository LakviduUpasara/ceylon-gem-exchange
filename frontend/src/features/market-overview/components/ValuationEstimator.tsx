"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Calculator, ShieldCheck, Sparkles, ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/useCurrency";
import {
  GEM_BENCHMARKS,
  QUALITY_TIERS,
  type QualityTier,
  type TreatmentMode,
} from "@/features/market-overview/data/market-data";

type LabTier = "international" | "ngja" | "uncertified";

const LAB_OPTIONS: { key: LabTier; label: string; factor: number }[] = [
  { key: "international", label: "GIA / GRS / Gübelin / SSEF", factor: 1.08 },
  { key: "ngja", label: "NGJA Sri Lanka Lab", factor: 1.0 },
  { key: "uncertified", label: "Uncertified (Desk Grade)", factor: 0.84 },
];

const CARAT_PRESETS = [1.5, 2.5, 3.5, 5.0];

function getCaratMultiplier(ct: number): number {
  if (ct < 1) return 0.45;
  if (ct < 2) return 0.65;
  if (ct < 3) return 1.0;
  if (ct < 5) return 1.55;
  if (ct < 8) return 2.3;
  return 2.9;
}

export function ValuationEstimator() {
  const { currency, formatPrice, formatSecondary } = useCurrency();
  const [varietyId, setVarietyId] = useState<string>(GEM_BENCHMARKS[0].id);
  const [caratInput, setCaratInput] = useState<string>("2.50");
  const [treatment, setTreatment] = useState<TreatmentMode>("unheated");
  const [quality, setQuality] = useState<QualityTier>("AAA");
  const [lab, setLab] = useState<LabTier>("international");

  const activeGem = useMemo(
    () => GEM_BENCHMARKS.find((g) => g.id === varietyId) ?? GEM_BENCHMARKS[0],
    [varietyId]
  );

  const effectiveTreatment: TreatmentMode =
    activeGem.heatedPerCtUsd === null ? "unheated" : treatment;

  const parsedCarat = useMemo(() => {
    const n = Number(caratInput);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(50, n);
  }, [caratInput]);

  const estimate = useMemo(() => {
    const baseBand =
      effectiveTreatment === "heated" && activeGem.heatedPerCtUsd
        ? activeGem.heatedPerCtUsd
        : activeGem.unheatedPerCtUsd;
    const weightMult = getCaratMultiplier(parsedCarat || 1);
    const tierMult = QUALITY_TIERS.find((t) => t.key === quality)?.multiplier ?? 1;
    const labMult = LAB_OPTIONS.find((l) => l.key === lab)?.factor ?? 1;
    const combined = weightMult * tierMult * labMult;

    const perCtLowUsd = Math.round(baseBand.low * combined);
    const perCtMedianUsd = Math.round(baseBand.median * combined);
    const perCtHighUsd = Math.round(baseBand.high * combined);

    return {
      perCtLowUsd,
      perCtMedianUsd,
      perCtHighUsd,
      totalLowUsd: Math.round(perCtLowUsd * parsedCarat),
      totalMedianUsd: Math.round(perCtMedianUsd * parsedCarat),
      totalHighUsd: Math.round(perCtHighUsd * parsedCarat),
    };
  }, [activeGem, effectiveTreatment, parsedCarat, quality, lab]);

  return (
    <div className="rounded-3xl border border-[#E2E8F2] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDF1F7] pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
            <Calculator className="h-3.5 w-3.5 text-[#D4AF37]" />
            Indicative Valuation Engine
          </p>
          <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38] sm:text-2xl">
            Ceylon Gem Market Price Estimator
          </h2>
        </div>
        <span
          suppressHydrationWarning
          className="rounded-full border border-[#D4AF37]/40 bg-[#FEF9E7] px-3 py-1 cgx-numeric text-xs font-bold text-[#926B07]"
        >
          Live in {currency}
        </span>
      </div>

      {/* Estimator Inputs */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {/* Variety */}
        <div>
          <label
            htmlFor="estimator-variety"
            className="mb-1.5 block text-xs font-bold text-[#071B38]"
          >
            Gemstone Variety
          </label>
          <select
            id="estimator-variety"
            value={varietyId}
            onChange={(e) => setVarietyId(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] px-3 text-sm font-semibold text-[#071B38] focus:border-[#0B43A8] focus:bg-white focus:outline-none"
          >
            {GEM_BENCHMARKS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.variety} ({g.primaryOrigin})
              </option>
            ))}
          </select>
        </div>

        {/* Carat Weight */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="estimator-carat" className="text-xs font-bold text-[#071B38]">
              Carat Weight (ct)
            </label>
            <div className="flex gap-1">
              {CARAT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCaratInput(preset.toFixed(1))}
                  className="rounded bg-[#F1F5FA] px-1.5 py-0.5 cgx-numeric text-[10px] font-bold text-[#334766] hover:bg-[#071B38] hover:text-[#E8CC6E] transition-colors"
                >
                  {preset}ct
                </button>
              ))}
            </div>
          </div>
          <input
            id="estimator-carat"
            type="number"
            min={0.2}
            max={50}
            step={0.1}
            value={caratInput}
            onChange={(e) => setCaratInput(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] px-3 cgx-numeric text-sm font-bold text-[#071B38] focus:border-[#0B43A8] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Treatment */}
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#071B38]">Treatment Status</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTreatment("unheated")}
              className={`h-10 rounded-xl border text-xs font-bold transition-all ${
                effectiveTreatment === "unheated"
                  ? "border-[#071B38] bg-[#071B38] text-[#E8CC6E]"
                  : "border-[#CBD5E1] bg-[#F8F9FC] text-[#475569] hover:text-[#071B38]"
              }`}
            >
              Unheated (Natural)
            </button>
            <button
              type="button"
              disabled={activeGem.heatedPerCtUsd === null}
              onClick={() => setTreatment("heated")}
              className={`h-10 rounded-xl border text-xs font-bold transition-all ${
                activeGem.heatedPerCtUsd === null
                  ? "cursor-not-allowed border-[#E2E8F2] bg-[#F8F9FC] text-[#94A3B8]"
                  : effectiveTreatment === "heated"
                    ? "border-[#0B43A8] bg-[#0B43A8] text-white"
                    : "border-[#CBD5E1] bg-[#F8F9FC] text-[#475569] hover:text-[#071B38]"
              }`}
            >
              {activeGem.heatedPerCtUsd === null ? "No-Heat Standard" : "Heated"}
            </button>
          </div>
        </div>

        {/* Lab Certificate */}
        <div>
          <label htmlFor="estimator-lab" className="mb-1.5 block text-xs font-bold text-[#071B38]">
            Gemological Lab Report
          </label>
          <select
            id="estimator-lab"
            value={lab}
            onChange={(e) => setLab(e.target.value as LabTier)}
            className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] px-3 text-xs font-semibold text-[#071B38] focus:border-[#0B43A8] focus:bg-white focus:outline-none"
          >
            {LAB_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quality Grade Pills */}
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-bold text-[#071B38]">Color &amp; Clarity Grade</p>
        <div className="grid grid-cols-3 gap-2">
          {QUALITY_TIERS.map((tier) => {
            const active = quality === tier.key;
            return (
              <button
                key={tier.key}
                type="button"
                onClick={() => setQuality(tier.key)}
                className={`rounded-xl border p-2.5 text-left transition-all ${
                  active
                    ? "border-[#D4AF37] bg-[#FEF9E7]"
                    : "border-[#E2E8F2] bg-[#F8F9FC] hover:border-[#CBD5E1]"
                }`}
              >
                <p className="text-xs font-bold text-[#071B38]">{tier.label}</p>
                <p className="mt-0.5 text-[10px] text-[#64748B]">{tier.shortDesc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Calculated Output Box */}
      <div className="mt-5 rounded-2xl border border-[#D4AF37]/40 bg-[#040F21] p-5 text-white">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9BB2D1]">
              Indicative Per-Carat Range
            </p>
            <p
              suppressHydrationWarning
              className="cgx-numeric mt-1.5 text-lg font-bold text-[#E8CC6E]"
            >
              {formatPrice(estimate.perCtLowUsd)} – {formatPrice(estimate.perCtHighUsd)} / ct
            </p>
            <p suppressHydrationWarning className="mt-1 text-xs text-[#B8D5F5]">
              Median: <strong className="cgx-numeric text-white">{formatPrice(estimate.perCtMedianUsd)}/ct</strong>
            </p>
          </div>

          <div className="sm:border-l sm:border-white/15 sm:pl-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#16C784]">
              Estimated Stone Value ({parsedCarat.toFixed(2)} ct)
            </p>
            <p
              suppressHydrationWarning
              className="cgx-numeric mt-1.5 text-xl font-extrabold text-white"
            >
              {formatPrice(estimate.totalLowUsd)} – {formatPrice(estimate.totalHighUsd)}
            </p>
            <p suppressHydrationWarning className="mt-1 cgx-numeric text-xs text-[#9BB2D1]">
              Median ≈ {formatSecondary(estimate.totalMedianUsd)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-1.5 text-[11px] text-[#9BB2D1]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
            Indicative Ceylon Market Benchmark only. Actual trade value depends on daylight color,
            cut proportions &amp; physical inspection.
          </p>
          <Link
            href={`/marketplace?q=${encodeURIComponent(activeGem.marketplaceQuery)}`}
            className="shrink-0"
          >
            <Button
              size="sm"
              className="bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38] hover:opacity-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Compare Live Vault
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#16C784]" />
        Calibrated against CGX Ratnapura &amp; Beruwala verified dealer desk trades.
      </p>
    </div>
  );
}
