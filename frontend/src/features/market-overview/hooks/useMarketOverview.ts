"use client";

import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import type {
  CountryGemDemand,
  MarketOverviewSnapshot,
  OriginComparisonGroup,
} from "@cgx/shared";
import { apiFetch } from "@/lib/api/client";
import { GEM_BENCHMARKS } from "@/features/market-overview/data/market-data";

const FALLBACK_ORIGIN_COMPARISONS: OriginComparisonGroup[] = [
  {
    key: "blue-sapphire",
    label: "Blue Sapphire",
    referenceSpec: "2–3 ct · AAA Investment · Unheated · GIA / GRS",
    ceylonAdvantageNote:
      "Ceylon Cornflower Blue delivers unmatched open daylight brilliance and sovereign NGJA ethical traceability at 60–75% lower entry cost than depleted Kashmir stones.",
    rows: [
      {
        origin: "Sri Lanka (Ceylon)",
        isCeylon: true,
        flagCode: "LK",
        perCtLowUsd: 2400,
        perCtHighUsd: 7500,
        opticalProfile: "Luminous Cornflower & Royal Blue · High brilliance even in evening light",
        ethicalRating: "Artisanal Eco-Certified",
        liquidity: "Very High",
        investmentVerdict: "Global gold standard for ethical liquidity & fine-jewelry appreciation",
      },
      {
        origin: "Kashmir (Historic)",
        isCeylon: false,
        flagCode: "IN",
        perCtLowUsd: 18000,
        perCtHighUsd: 55000,
        opticalProfile: "Sleepy velvety cornflower blue (historic mines exhausted in 1930s)",
        ethicalRating: "Historic / Depleted",
        liquidity: "Rare / Auction Only",
        investmentVerdict: "Ultra-rare museum tier; primarily Christie's / Sotheby's estates",
      },
      {
        origin: "Burma (Myanmar)",
        isCeylon: false,
        flagCode: "MM",
        perCtLowUsd: 5200,
        perCtHighUsd: 15000,
        opticalProfile: "Deep intense royal-ink blue with strong saturation",
        ethicalRating: "Mixed / Limited",
        liquidity: "High",
        investmentVerdict: "High value, but US/EU luxury houses face strict sanctions compliance",
      },
      {
        origin: "Madagascar (Ilakaka)",
        isCeylon: false,
        flagCode: "MG",
        perCtLowUsd: 1800,
        perCtHighUsd: 5600,
        opticalProfile: "Wide tonal range; top stones resemble Ceylon but trade at origin discount",
        ethicalRating: "Mixed / Limited",
        liquidity: "High",
        investmentVerdict: "Competitive commercial alternative; lower heritage resale premium",
      },
      {
        origin: "Australia (New England)",
        isCeylon: false,
        flagCode: "AU",
        perCtLowUsd: 550,
        perCtHighUsd: 1600,
        opticalProfile: "Darker teal-navy & parti-color tones; higher iron content",
        ethicalRating: "Strict Regulated",
        liquidity: "Moderate",
        investmentVerdict: "Popular for modern teal engagement rings; lower classic blue value",
      },
    ],
  },
  {
    key: "ruby",
    label: "Crimson Ruby",
    referenceSpec: "2–3 ct · AAA Unheated · Vivid Red · GIA / Gübelin",
    ceylonAdvantageNote:
      "Elahera & Ratnapura rubies command strong collector appeal for their electric fluorescence, clean crystal transparency, and 100% conflict-free legal export.",
    rows: [
      {
        origin: "Sri Lanka (Elahera / Ceylon)",
        isCeylon: true,
        flagCode: "LK",
        perCtLowUsd: 2800,
        perCtHighUsd: 8800,
        opticalProfile: "Bright raspberry-crimson with high clarity & glowing natural UV fire",
        ethicalRating: "Artisanal Eco-Certified",
        liquidity: "Very High",
        investmentVerdict: "Cleanest conflict-free origin; strong upward demand in Japan & Europe",
      },
      {
        origin: "Burma (Mogok)",
        isCeylon: false,
        flagCode: "MM",
        perCtLowUsd: 12000,
        perCtHighUsd: 42000,
        opticalProfile: "Classic deep Pigeon Blood red with intense fluorescence",
        ethicalRating: "Mixed / Limited",
        liquidity: "Rare / Auction Only",
        investmentVerdict: "Top auction tier, restricted by Western import/sanction controls",
      },
      {
        origin: "Mozambique (Montepuez)",
        isCeylon: false,
        flagCode: "MZ",
        perCtLowUsd: 3500,
        perCtHighUsd: 11500,
        opticalProfile: "Rich iron-bearing vivid red; strong modern commercial supply",
        ethicalRating: "Strict Regulated",
        liquidity: "Very High",
        investmentVerdict: "Primary modern industrial supply; higher iron reduces UV glow",
      },
      {
        origin: "Thailand (Chanthaburi)",
        isCeylon: false,
        flagCode: "TH",
        perCtLowUsd: 1400,
        perCtHighUsd: 4200,
        opticalProfile: "Deeper brownish-garnet red; majority require thermal treatment",
        ethicalRating: "Strict Regulated",
        liquidity: "Moderate",
        investmentVerdict: "Mostly heated jewelry market; unheated gems are rare",
      },
    ],
  },
  {
    key: "padparadscha",
    label: "Padparadscha Sapphire",
    referenceSpec: "2–3 ct · AAA Unheated · True Lotus Pink-Orange · GRS / GIA",
    ceylonAdvantageNote:
      "Named directly from Sinhala 'Padma Raga' (Lotus Blossom), Sri Lanka is the original benchmark authority for true pastel sunrise Padparadscha worldwide.",
    rows: [
      {
        origin: "Sri Lanka (Ratnapura)",
        isCeylon: true,
        flagCode: "LK",
        perCtLowUsd: 3600,
        perCtHighUsd: 11500,
        opticalProfile: "Delicate sunrise marriage of lotus pink & tropical orange with open brilliance",
        ethicalRating: "Artisanal Eco-Certified",
        liquidity: "Very High",
        investmentVerdict: "Undisputed global benchmark; highest collector premium in Japan & Switzerland",
      },
      {
        origin: "Madagascar",
        isCeylon: false,
        flagCode: "MG",
        perCtLowUsd: 2400,
        perCtHighUsd: 7800,
        opticalProfile: "Slightly deeper pinkish-peach saturation; finer lots closely rival Ceylon",
        ethicalRating: "Mixed / Limited",
        liquidity: "High",
        investmentVerdict: "Strong secondary source; trades ~20–30% below identical Ceylon GRS stones",
      },
      {
        origin: "Tanzania (Umba / Tunduru)",
        isCeylon: false,
        flagCode: "TZ",
        perCtLowUsd: 1600,
        perCtHighUsd: 4900,
        opticalProfile: "Warmer orange-brownish sunset tones; smaller clean crystal yields",
        ethicalRating: "Mixed / Limited",
        liquidity: "Moderate",
        investmentVerdict: "Niche boutique appeal; narrower institutional resale depth",
      },
    ],
  },
];

const FALLBACK_COUNTRY_DEMANDS: CountryGemDemand[] = [
  {
    countryCode: "CH",
    countryName: "Switzerland",
    tradingHub: "Geneva & Zurich",
    currency: "CHF",
    demandScore: 97,
    growth30dPct: 8.4,
    status: "Surging",
    topVarieties: ["Blue Sapphire", "Padparadscha", "Alexandrite"],
    preferredCarat: "3.0 – 10.0+ ct",
    typicalBudgetUsd: { min: 15000, max: 120000 },
    buyerProfile: "Private Banks, Haute Joaillerie & Family Vaults",
    marketInsight:
      "Intense demand for Gübelin / SSEF certified unheated Ratnapura Cornflower Blues above 5 carats ahead of Geneva auction cycles.",
  },
  {
    countryCode: "JP",
    countryName: "Japan",
    tradingHub: "Tokyo (Okachimachi) & Kofu",
    currency: "JPY",
    demandScore: 95,
    growth30dPct: 7.1,
    status: "Surging",
    topVarieties: ["Padparadscha", "Alexandrite", "Cat's Eye"],
    preferredCarat: "1.5 – 4.5 ct",
    typicalBudgetUsd: { min: 6500, max: 45000 },
    buyerProfile: "Master Fine Jewelers & Connoisseur Collectors",
    marketInsight:
      "World's #1 connoisseur market for clean Lotus Padparadscha and 100%-shift Okkampitiya Alexandrite with precision Ceylon cutting.",
  },
  {
    countryCode: "US",
    countryName: "United States",
    tradingHub: "New York & Los Angeles",
    currency: "USD",
    demandScore: 93,
    growth30dPct: 6.5,
    status: "Surging",
    topVarieties: ["Blue Sapphire", "Padparadscha", "Ruby"],
    preferredCarat: "2.0 – 6.0 ct",
    typicalBudgetUsd: { min: 8000, max: 65000 },
    buyerProfile: "Bespoke Engagement Designers & Private Collectors",
    marketInsight:
      "Booming bridal shift toward ethically mined GIA-certified Ceylon Blue & Padparadscha engagement rings with verified origin passports.",
  },
  {
    countryCode: "TH",
    countryName: "Thailand",
    tradingHub: "Bangkok (Silom) & Chanthaburi",
    currency: "THB",
    demandScore: 90,
    growth30dPct: 4.9,
    status: "High",
    topVarieties: ["Blue Sapphire", "Ruby", "Spinel"],
    preferredCarat: "1.0 – 5.0 ct",
    typicalBudgetUsd: { min: 3500, max: 35000 },
    buyerProfile: "Global Wholesale Bourse & Export Re-Cutters",
    marketInsight:
      "Active wholesale absorption from Beruwala China Fort desks for calibrated sapphire suites, vivid spinels, and fine heated corundum.",
  },
  {
    countryCode: "HK",
    countryName: "Hong Kong & China",
    tradingHub: "Hong Kong & Shenzhen",
    currency: "HKD",
    demandScore: 89,
    growth30dPct: 5.3,
    status: "High",
    topVarieties: ["Blue Sapphire", "Ruby", "Spinel"],
    preferredCarat: "3.0 – 8.0 ct",
    typicalBudgetUsd: { min: 10000, max: 85000 },
    buyerProfile: "Luxury Brands & East Asian Auction Buyers",
    marketInsight:
      "Strong appetite for GRS 'Royal Blue' and vivid crimson Elahera rubies with high transparency and saturated royal tones.",
  },
  {
    countryCode: "AE",
    countryName: "UAE & Middle East",
    tradingHub: "Dubai (DMCC) & Riyadh",
    currency: "AED",
    demandScore: 88,
    growth30dPct: 6.8,
    status: "High",
    topVarieties: ["Blue Sapphire", "Yellow Sapphire", "Alexandrite"],
    preferredCarat: "4.0 – 12.0 ct",
    typicalBudgetUsd: { min: 14000, max: 110000 },
    buyerProfile: "Royal Houses, High-Jewelry Suites & Investors",
    marketInsight:
      "Rapidly growing GCC demand for large 5ct+ matched sapphire suites and rare investment-grade unheated collector stones.",
  },
  {
    countryCode: "GB",
    countryName: "UK & Europe",
    tradingHub: "London (Hatton Garden) & Paris",
    currency: "GBP",
    demandScore: 85,
    growth30dPct: 4.2,
    status: "Growing",
    topVarieties: ["Blue Sapphire", "Padparadscha", "Moonstone"],
    preferredCarat: "1.5 – 5.0 ct",
    typicalBudgetUsd: { min: 7000, max: 55000 },
    buyerProfile: "Heritage Jewelry Houses & Ethical Retailers",
    marketInsight:
      "Strong heritage preference for Royal Ceylon Blue engagement sapphires backed by NGJA eco-mining & land reclamation provenance.",
  },
  {
    countryCode: "IN",
    countryName: "India",
    tradingHub: "Mumbai, Jaipur & New Delhi",
    currency: "INR",
    demandScore: 86,
    growth30dPct: 5.7,
    status: "Growing",
    topVarieties: ["Yellow Sapphire", "Blue Sapphire", "Cat's Eye"],
    preferredCarat: "3.0 – 7.0 ct",
    typicalBudgetUsd: { min: 2500, max: 22000 },
    buyerProfile: "Jyotish (Vedic Astrological) & Bridal Fine Jewelers",
    marketInsight:
      "Consistent year-round demand for natural unheated Ceylon Pukhraj (Yellow Sapphire), Neelam (Blue Sapphire), and Lehsunia (Cat's Eye).",
  },
];

export const FALLBACK_MARKET_SNAPSHOT: MarketOverviewSnapshot = {
  source: "calibrated_desk",
  calibratedAt: "2026-11-30T00:00:00.000Z",
  kpis: {
    activeVaultValueUsd: 4820000,
    activeVaultGrowthPct: 14.2,
    volume30dUsd: 1385000,
    settledDeals30d: 118,
    avgBuyerOfferRatioPct: 92.4,
    topOriginName: "Ratnapura",
    topOriginLead: "Unheated Blue & Padparadscha",
  },
  benchmarks: GEM_BENCHMARKS,
  originComparisons: FALLBACK_ORIGIN_COMPARISONS,
  countryDemands: FALLBACK_COUNTRY_DEMANDS,
};

const emptySubscribe = () => () => {};

async function fetchMarketOverviewFromBackend(): Promise<MarketOverviewSnapshot> {
  try {
    const res = await apiFetch<MarketOverviewSnapshot>("/market-overview");
    if (res.success && res.data.benchmarks.length > 0) {
      return res.data;
    }
  } catch {
    // Graceful fallback when backend dev server is offline during standalone frontend preview
  }
  return FALLBACK_MARKET_SNAPSHOT;
}

export function useMarketOverview() {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { data, isFetching } = useQuery({
    queryKey: ["cgx-market-overview-snapshot"],
    queryFn: fetchMarketOverviewFromBackend,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const snapshot = isHydrated && data ? data : FALLBACK_MARKET_SNAPSHOT;

  return {
    snapshot,
    isLiveBackend: snapshot.source === "live_api",
    isFetching,
  };
}
