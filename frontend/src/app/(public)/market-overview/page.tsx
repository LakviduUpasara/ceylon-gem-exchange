import type { Metadata } from "next";
import { MarketOverviewDashboard } from "@/features/market-overview/components/MarketOverviewDashboard";

export const metadata: Metadata = {
  title: "Ceylon Gem Market Overview · Per-Carat Price Index & Trends | CGX",
  description:
    "Live Sri Lankan gemstone market intelligence — Unheated vs Heated per-carat benchmark price bands, Recharts price trends, verified closed trades, Ratnapura & China Fort hub pulse, and an indicative price estimator in 16 global currencies.",
};

export default function MarketOverviewPage() {
  return <MarketOverviewDashboard />;
}
