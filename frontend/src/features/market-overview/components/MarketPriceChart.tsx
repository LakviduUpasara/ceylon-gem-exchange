"use client";

import { useState, useMemo, useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { useCurrency } from "@/hooks/useCurrency";
import {
  GEM_BENCHMARKS,
  PRICE_HISTORY_BY_VARIETY,
  type TimeframeKey,
} from "@/features/market-overview/data/market-data";

const CHART_VARIETIES = [
  { id: "blue-sapphire", label: "Blue Sapphire" },
  { id: "padparadscha", label: "Padparadscha" },
  { id: "ceylon-ruby", label: "Elahera Ruby" },
  { id: "alexandrite", label: "Alexandrite" },
  { id: "cats-eye", label: "Cat's Eye" },
] as const;

const TIMEFRAMES: TimeframeKey[] = ["3M", "6M", "1Y", "3Y"];
const emptySubscribe = () => () => {};

function formatCompactAxis(value: number, symbol: string): string {
  if (value >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${symbol}${(value / 1_000).toFixed(0)}k`;
  return `${symbol}${value}`;
}

export function MarketPriceChart() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { currency, meta, activeRate, formatPrice } = useCurrency();
  const [varietyId, setVarietyId] = useState<string>("blue-sapphire");
  const [timeframe, setTimeframe] = useState<TimeframeKey>("1Y");

  const activeBenchmark = useMemo(
    () => GEM_BENCHMARKS.find((b) => b.id === varietyId) ?? GEM_BENCHMARKS[0],
    [varietyId]
  );

  const hasHeatedSeries = activeBenchmark.heatedPerCtUsd !== null;

  const chartData = useMemo(() => {
    const raw =
      PRICE_HISTORY_BY_VARIETY[varietyId]?.[timeframe] ??
      PRICE_HISTORY_BY_VARIETY["blue-sapphire"]["1Y"];
    return raw.map((pt) => ({
      period: pt.period,
      unheatedUsd: pt.unheatedUsd,
      heatedUsd: pt.heatedUsd,
      unheatedLocal: Math.round(pt.unheatedUsd * activeRate),
      heatedLocal: pt.heatedUsd > 0 ? Math.round(pt.heatedUsd * activeRate) : 0,
    }));
  }, [varietyId, timeframe, activeRate]);

  const periodReturnPct = useMemo(() => {
    if (chartData.length < 2) return 0;
    const first = chartData[0].unheatedUsd;
    const last = chartData[chartData.length - 1].unheatedUsd;
    if (first <= 0) return 0;
    return Number((((last - first) / first) * 100).toFixed(1));
  }, [chartData]);

  const latestPoint = chartData[chartData.length - 1];

  return (
    <div className="rounded-3xl border border-[#E2E8F2] bg-white p-5 sm:p-6 shadow-sm">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-[#EDF1F7] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
            Historical Per-Carat Index (2–3 ct AAA)
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
            <h2 className="font-serif-luxury text-xl font-bold text-[#071B38] sm:text-2xl">
              {activeBenchmark.variety}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#16C784]/12 px-2.5 py-0.5 cgx-numeric text-xs font-bold text-[#087A60]">
              <TrendingUp className="h-3.5 w-3.5" />+{periodReturnPct}% ({timeframe})
            </span>
          </div>
          <p suppressHydrationWarning className="mt-1 text-xs text-[#64748B]">
            Current Unheated Median:{" "}
            <strong className="cgx-numeric text-[#071B38]">
              {latestPoint ? formatPrice(latestPoint.unheatedUsd) : "—"}/ct
            </strong>
            {hasHeatedSeries && latestPoint ? (
              <>
                {" "}
                · Heated Median:{" "}
                <strong className="cgx-numeric text-[#0B43A8]">
                  {formatPrice(latestPoint.heatedUsd)}/ct
                </strong>
              </>
            ) : (
              " · Naturally traded unheated"
            )}
          </p>
        </div>

        {/* Timeframe Switcher */}
        <div className="inline-flex shrink-0 self-start rounded-xl border border-[#E2E8F2] bg-[#F8F9FC] p-1">
          {TIMEFRAMES.map((tf) => {
            const active = tf === timeframe;
            return (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-lg px-3 py-1.5 cgx-numeric text-xs font-bold transition-all ${
                  active
                    ? "bg-[#071B38] text-[#E8CC6E] shadow-xs"
                    : "text-[#64748B] hover:text-[#071B38]"
                }`}
              >
                {tf}
              </button>
            );
          })}
        </div>
      </div>

      {/* Variety Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CHART_VARIETIES.map((v) => {
            const active = v.id === varietyId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVarietyId(v.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#0B43A8] text-white shadow-xs"
                    : "bg-[#F1F5FA] text-[#475569] hover:bg-[#E2E8F2] hover:text-[#071B38]"
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[11px] font-semibold text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D4AF37]" />
            Unheated (Natural)
          </span>
          {hasHeatedSeries && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2878DB]" />
              Heated
            </span>
          )}
        </div>
      </div>

      {/* Recharts AreaChart Container */}
      <div className="mt-5 h-[290px] w-full">
        {isClient ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="cgxUnheatedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="cgxHeatedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2878DB" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2878DB" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F2" vertical={false} />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F2" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                width={66}
                tickFormatter={(val: number) => formatCompactAxis(val, meta.symbol)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#040F21",
                  border: "1px solid rgba(212, 175, 55, 0.45)",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
                }}
                labelStyle={{ color: "#E8CC6E", fontWeight: 700, marginBottom: "4px" }}
                formatter={(value, name) => {
                  const num = typeof value === "number" ? value : Number(value ?? 0);
                  const label = name === "unheatedLocal" ? "Unheated / ct" : "Heated / ct";
                  return [`${meta.symbol} ${num.toLocaleString("en-US")} (${currency})`, label];
                }}
              />
              <Area
                type="monotone"
                dataKey="unheatedLocal"
                stroke="#D4AF37"
                strokeWidth={2.75}
                fill="url(#cgxUnheatedGrad)"
                activeDot={{ r: 5, fill: "#D4AF37", stroke: "#040F21", strokeWidth: 2 }}
              />
              {hasHeatedSeries && (
                <Area
                  type="monotone"
                  dataKey="heatedLocal"
                  stroke="#2878DB"
                  strokeWidth={2.25}
                  fill="url(#cgxHeatedGrad)"
                  activeDot={{ r: 4.5, fill: "#2878DB", stroke: "#FFFFFF", strokeWidth: 2 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl bg-[#F8F9FC] text-xs text-[#64748B]">
            Loading Ceylon Gem Price Index chart...
          </div>
        )}
      </div>
    </div>
  );
}
