import type { SupportedCurrency } from "../config/app.config";

export interface PerCaratBandUsd {
  low: number;
  median: number;
  high: number;
}

export interface MarketOverviewKpis {
  activeVaultValueUsd: number;
  activeVaultGrowthPct: number;
  volume30dUsd: number;
  settledDeals30d: number;
  avgBuyerOfferRatioPct: number;
  topOriginName: string;
  topOriginLead: string;
}

export interface MarketBenchmarkEntry {
  id: string;
  variety: string;
  sinhala: string;
  primaryOrigin: string;
  unheatedPerCtUsd: PerCaratBandUsd;
  heatedPerCtUsd: PerCaratBandUsd | null;
  change30dPct: number;
  demandLevel: "Surging" | "High" | "Steady";
  avgOfferRatioPct: number;
  marketplaceQuery: string;
}

export type ComparisonCategoryKey = "blue-sapphire" | "ruby" | "padparadscha";

export interface OriginComparisonRow {
  origin: string;
  isCeylon: boolean;
  flagCode: string;
  perCtLowUsd: number;
  perCtHighUsd: number;
  opticalProfile: string;
  ethicalRating: "Artisanal Eco-Certified" | "Strict Regulated" | "Mixed / Limited" | "Historic / Depleted";
  liquidity: "Very High" | "High" | "Rare / Auction Only" | "Moderate";
  investmentVerdict: string;
}

export interface OriginComparisonGroup {
  key: ComparisonCategoryKey;
  label: string;
  referenceSpec: string;
  ceylonAdvantageNote: string;
  rows: OriginComparisonRow[];
}

export interface CountryGemDemand {
  countryCode: string;
  countryName: string;
  tradingHub: string;
  currency: SupportedCurrency;
  demandScore: number;
  growth30dPct: number;
  status: "Surging" | "High" | "Growing" | "Steady";
  topVarieties: string[];
  preferredCarat: string;
  typicalBudgetUsd: { min: number; max: number };
  buyerProfile: string;
  marketInsight: string;
}

export interface MarketOverviewSnapshot {
  source: "live_api" | "calibrated_desk";
  calibratedAt: string;
  kpis: MarketOverviewKpis;
  benchmarks: MarketBenchmarkEntry[];
  originComparisons: OriginComparisonGroup[];
  countryDemands: CountryGemDemand[];
}
