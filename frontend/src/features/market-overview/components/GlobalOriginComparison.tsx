"use client";

import { useState } from "react";
import Link from "next/link";
import { Globe, Crown, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import type { ComparisonCategoryKey, OriginComparisonGroup } from "@cgx/shared";
import { useCurrency } from "@/hooks/useCurrency";

export function GlobalOriginComparison({
  comparisons,
}: {
  comparisons: OriginComparisonGroup[];
}) {
  const { currency, formatPrice } = useCurrency();
  const [activeKey, setActiveKey] = useState<ComparisonCategoryKey>("blue-sapphire");

  const activeGroup = comparisons.find((g) => g.key === activeKey) ?? comparisons[0];
  if (!activeGroup) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-[#E2E8F2] bg-white shadow-sm">
      {/* Header & Category Tabs */}
      <div className="border-b border-[#EDF1F7] bg-[#F8FAFD] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
              <Globe className="h-3.5 w-3.5 text-[#D4AF37]" />
              Global Origin Comparison ·{" "}
              <span className="tracking-normal font-medium text-[#087A60]">
                ශ්‍රී ලංකාව සහ ලෝක වෙළඳපොළ සංසන්දනය
              </span>
            </p>
            <h2 className="font-serif-luxury mt-1 text-2xl font-bold text-[#071B38]">
              Ceylon vs. Competing Global Gem Origins
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Reference Grade: <strong className="text-[#071B38]">{activeGroup.referenceSpec}</strong>
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#CBD5E1] bg-white p-1 self-start">
            {comparisons.map((group) => {
              const selected = group.key === activeGroup.key;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => setActiveKey(group.key)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                    selected
                      ? "bg-[#071B38] text-[#E8CC6E] shadow-xs"
                      : "text-[#64748B] hover:text-[#071B38]"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ceylon Investment Advantage Highlight */}
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-r from-[#071B38] to-[#0B2A57] p-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CC6E]" />
            <p className="text-xs leading-relaxed text-[#E2ECF9]">
              <strong className="text-[#F6E299]">Ceylon Global Advantage: </strong>
              {activeGroup.ceylonAdvantageNote}
            </p>
          </div>
          <Link
            href={`/marketplace?q=${encodeURIComponent(activeGroup.label.split(" ")[0])}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-[#071B38] hover:opacity-95 transition-opacity"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Explore Ceylon Stones
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead>
            <tr className="border-b border-[#EDF1F7] bg-[#F8F9FC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <th className="py-3.5 pl-6 pr-3">Origin</th>
              <th suppressHydrationWarning className="px-3 py-3.5 text-right">
                Per-Carat Band ({currency})
              </th>
              <th className="px-3 py-3.5">Optical Signature</th>
              <th className="px-3 py-3.5">Ethical Traceability</th>
              <th className="px-3 py-3.5">Liquidity</th>
              <th className="py-3.5 pl-3 pr-6">Global Collector Verdict</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF1F7] text-xs">
            {activeGroup.rows.map((row) => (
              <tr
                key={row.origin}
                className={
                  row.isCeylon
                    ? "bg-[#FFFBEB]/85 hover:bg-[#FEF3C7]/60 transition-colors"
                    : "hover:bg-[#F8FAFD] transition-colors"
                }
              >
                <td className="py-4 pl-6 pr-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-7 w-8 shrink-0 items-center justify-center rounded-md cgx-numeric text-[11px] font-extrabold ${
                        row.isCeylon
                          ? "bg-[#071B38] text-[#E8CC6E] ring-1 ring-[#D4AF37]"
                          : "bg-[#F1F5FA] text-[#475569]"
                      }`}
                    >
                      {row.flagCode}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#071B38]">{row.origin}</span>
                        {row.isCeylon && (
                          <span className="rounded-full bg-[#D4AF37] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#071B38]">
                            CGX Origin
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                <td
                  suppressHydrationWarning
                  className="px-3 py-4 text-right cgx-numeric font-extrabold text-[#071B38] whitespace-nowrap"
                >
                  {formatPrice(row.perCtLowUsd)} – {formatPrice(row.perCtHighUsd)}
                  <span className="block text-[10px] font-medium text-[#64748B]">per carat</span>
                </td>

                <td className="px-3 py-4 text-[#3B4E6B] max-w-[230px] leading-relaxed">
                  {row.opticalProfile}
                </td>

                <td className="px-3 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      row.ethicalRating === "Artisanal Eco-Certified"
                        ? "bg-[#16C784]/15 text-[#087A60]"
                        : row.ethicalRating === "Strict Regulated"
                          ? "bg-[#DBEAFE] text-[#1E40AF]"
                          : "bg-[#FEF3C7] text-[#92400E]"
                    }`}
                  >
                    {row.ethicalRating === "Artisanal Eco-Certified" && (
                      <ShieldCheck className="h-3 w-3" />
                    )}
                    {row.ethicalRating}
                  </span>
                </td>

                <td className="px-3 py-4 whitespace-nowrap font-bold text-[#071B38]">
                  {row.liquidity}
                </td>

                <td className="py-4 pl-3 pr-6 text-[#475569] max-w-[240px] leading-relaxed">
                  {row.investmentVerdict}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
