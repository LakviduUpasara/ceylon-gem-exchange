import type { DisplayCurrency } from "@cgx/shared";

export type TreatmentMode = "unheated" | "heated";
export type WeightBracket = "1-2ct" | "2-3ct" | "3-5ct" | "5ct+";
export type QualityTier = "AAA" | "AA" | "A";
export type TimeframeKey = "3M" | "6M" | "1Y" | "3Y";

export interface GemBenchmarkItem {
  id: string;
  variety: string;
  sinhala: string;
  primaryOrigin: string;
  /** Reference 2-3 ct AAA per-carat USD prices */
  unheatedPerCtUsd: { low: number; median: number; high: number };
  /** Heated per-carat USD prices (null when variety is normally traded unheated only) */
  heatedPerCtUsd: { low: number; median: number; high: number } | null;
  change30dPct: number;
  demandLevel: "Surging" | "High" | "Steady";
  avgOfferRatioPct: number;
  marketplaceQuery: string;
}

export interface VerifiedTradeRecord {
  id: string;
  stone: string;
  carat: string;
  treatment: "Unheated" | "Heated";
  origin: string;
  lab: string;
  pricePerCtUsd: number;
  totalUsd: number;
  tradeType: "Direct Trade" | "Live Auction" | "Fixed Price";
  timeAgo: string;
}

export interface RegionalHubPulseItem {
  hub: string;
  sinhala: string;
  role: string;
  leadStone: string;
  supplyStatus: string;
  demandScore: number;
  trendNote: string;
  accentColor: string;
}

export interface GemShowEvent {
  name: string;
  city: string;
  dates: string;
  impact: "Peak Export" | "Collector Benchmark" | "Wholesale Hub";
  focus: string;
}

export interface PriceHistoryPoint {
  period: string;
  unheatedUsd: number;
  heatedUsd: number;
}

export const WEIGHT_BRACKETS: { key: WeightBracket; label: string; multiplier: number }[] = [
  { key: "1-2ct", label: "1 – 2 ct", multiplier: 0.62 },
  { key: "2-3ct", label: "2 – 3 ct", multiplier: 1.0 },
  { key: "3-5ct", label: "3 – 5 ct", multiplier: 1.55 },
  { key: "5ct+", label: "5+ ct", multiplier: 2.35 },
];

export const QUALITY_TIERS: {
  key: QualityTier;
  label: string;
  shortDesc: string;
  multiplier: number;
}[] = [
  { key: "AAA", label: "AAA · Investment", shortDesc: "Vivid color, eye-clean", multiplier: 1.0 },
  { key: "AA", label: "AA · Fine Jewelry", shortDesc: "Strong color, minor silk", multiplier: 0.58 },
  { key: "A", label: "A · Commercial", shortDesc: "Standard trade grade", multiplier: 0.28 },
];

export const GEM_BENCHMARKS: GemBenchmarkItem[] = [
  {
    id: "blue-sapphire",
    variety: "Ceylon Blue Sapphire",
    sinhala: "නිල් මැණික",
    primaryOrigin: "Ratnapura / Elahera",
    unheatedPerCtUsd: { low: 2400, median: 4200, high: 7500 },
    heatedPerCtUsd: { low: 1100, median: 1950, high: 3400 },
    change30dPct: 4.8,
    demandLevel: "Surging",
    avgOfferRatioPct: 93,
    marketplaceQuery: "Blue Sapphire",
  },
  {
    id: "padparadscha",
    variety: "Lotus Padparadscha",
    sinhala: "පද්මරාග",
    primaryOrigin: "Ratnapura Valley",
    unheatedPerCtUsd: { low: 3600, median: 6400, high: 11500 },
    heatedPerCtUsd: { low: 1650, median: 2900, high: 5200 },
    change30dPct: 6.2,
    demandLevel: "Surging",
    avgOfferRatioPct: 95,
    marketplaceQuery: "Padparadscha",
  },
  {
    id: "ceylon-ruby",
    variety: "Elahera Crimson Ruby",
    sinhala: "රතු මැණික",
    primaryOrigin: "Elahera",
    unheatedPerCtUsd: { low: 2800, median: 4600, high: 8800 },
    heatedPerCtUsd: { low: 1200, median: 2150, high: 3900 },
    change30dPct: 3.1,
    demandLevel: "High",
    avgOfferRatioPct: 91,
    marketplaceQuery: "Ruby",
  },
  {
    id: "alexandrite",
    variety: "Color-Change Alexandrite",
    sinhala: "ඇලෙක්සැන්ඩ්‍රයිට්",
    primaryOrigin: "Okkampitiya",
    unheatedPerCtUsd: { low: 5200, median: 9400, high: 16500 },
    heatedPerCtUsd: null,
    change30dPct: 7.4,
    demandLevel: "Surging",
    avgOfferRatioPct: 96,
    marketplaceQuery: "Alexandrite",
  },
  {
    id: "cats-eye",
    variety: "Honey Cat's Eye Chrysoberyl",
    sinhala: "වෛරෝඩි",
    primaryOrigin: "Balangoda / Rakwana",
    unheatedPerCtUsd: { low: 1350, median: 2350, high: 4400 },
    heatedPerCtUsd: null,
    change30dPct: 2.4,
    demandLevel: "High",
    avgOfferRatioPct: 90,
    marketplaceQuery: "Cat's Eye",
  },
  {
    id: "yellow-sapphire",
    variety: "Ceylon Canary Yellow Sapphire",
    sinhala: "පුෂ්පරාග",
    primaryOrigin: "Ratnapura / Pelmadulla",
    unheatedPerCtUsd: { low: 950, median: 1650, high: 2900 },
    heatedPerCtUsd: { low: 480, median: 880, high: 1550 },
    change30dPct: 1.9,
    demandLevel: "Steady",
    avgOfferRatioPct: 89,
    marketplaceQuery: "Yellow Sapphire",
  },
  {
    id: "vivid-spinel",
    variety: "Elahera Vivid Pink/Red Spinel",
    sinhala: "රතු කිරිංචි (Spinel)",
    primaryOrigin: "Elahera",
    unheatedPerCtUsd: { low: 1150, median: 2100, high: 3800 },
    heatedPerCtUsd: null,
    change30dPct: 5.1,
    demandLevel: "High",
    avgOfferRatioPct: 92,
    marketplaceQuery: "Spinel",
  },
  {
    id: "blue-moonstone",
    variety: "Royal Blue Sheen Moonstone",
    sinhala: "චන්ද්‍රකාන්ති",
    primaryOrigin: "Meetiyagoda",
    unheatedPerCtUsd: { low: 220, median: 460, high: 950 },
    heatedPerCtUsd: null,
    change30dPct: 1.4,
    demandLevel: "Steady",
    avgOfferRatioPct: 88,
    marketplaceQuery: "Moonstone",
  },
];

export const PRICE_HISTORY_BY_VARIETY: Record<
  string,
  Record<TimeframeKey, PriceHistoryPoint[]>
> = {
  "blue-sapphire": {
    "3M": [
      { period: "Sep W1", unheatedUsd: 3920, heatedUsd: 1840 },
      { period: "Sep W3", unheatedUsd: 3980, heatedUsd: 1860 },
      { period: "Oct W1", unheatedUsd: 4050, heatedUsd: 1890 },
      { period: "Oct W3", unheatedUsd: 4090, heatedUsd: 1910 },
      { period: "Nov W1", unheatedUsd: 4140, heatedUsd: 1925 },
      { period: "Nov W4", unheatedUsd: 4200, heatedUsd: 1950 },
    ],
    "6M": [
      { period: "Jun", unheatedUsd: 3740, heatedUsd: 1760 },
      { period: "Jul", unheatedUsd: 3810, heatedUsd: 1795 },
      { period: "Aug", unheatedUsd: 3880, heatedUsd: 1820 },
      { period: "Sep", unheatedUsd: 3960, heatedUsd: 1855 },
      { period: "Oct", unheatedUsd: 4080, heatedUsd: 1905 },
      { period: "Nov", unheatedUsd: 4200, heatedUsd: 1950 },
    ],
    "1Y": [
      { period: "Dec '25", unheatedUsd: 3420, heatedUsd: 1640 },
      { period: "Feb '26", unheatedUsd: 3560, heatedUsd: 1690 },
      { period: "Apr '26", unheatedUsd: 3680, heatedUsd: 1740 },
      { period: "Jun '26", unheatedUsd: 3790, heatedUsd: 1790 },
      { period: "Aug '26", unheatedUsd: 3920, heatedUsd: 1845 },
      { period: "Oct '26", unheatedUsd: 4090, heatedUsd: 1910 },
      { period: "Nov '26", unheatedUsd: 4200, heatedUsd: 1950 },
    ],
    "3Y": [
      { period: "2024 Q1", unheatedUsd: 2780, heatedUsd: 1410 },
      { period: "2024 Q3", unheatedUsd: 3020, heatedUsd: 1510 },
      { period: "2025 Q1", unheatedUsd: 3260, heatedUsd: 1590 },
      { period: "2025 Q3", unheatedUsd: 3510, heatedUsd: 1680 },
      { period: "2026 Q1", unheatedUsd: 3740, heatedUsd: 1775 },
      { period: "2026 Q4", unheatedUsd: 4200, heatedUsd: 1950 },
    ],
  },
  padparadscha: {
    "3M": [
      { period: "Sep W1", unheatedUsd: 5920, heatedUsd: 2720 },
      { period: "Sep W3", unheatedUsd: 6040, heatedUsd: 2760 },
      { period: "Oct W1", unheatedUsd: 6120, heatedUsd: 2800 },
      { period: "Oct W3", unheatedUsd: 6220, heatedUsd: 2840 },
      { period: "Nov W1", unheatedUsd: 6310, heatedUsd: 2870 },
      { period: "Nov W4", unheatedUsd: 6400, heatedUsd: 2900 },
    ],
    "6M": [
      { period: "Jun", unheatedUsd: 5620, heatedUsd: 2580 },
      { period: "Jul", unheatedUsd: 5760, heatedUsd: 2640 },
      { period: "Aug", unheatedUsd: 5890, heatedUsd: 2690 },
      { period: "Sep", unheatedUsd: 6020, heatedUsd: 2755 },
      { period: "Oct", unheatedUsd: 6210, heatedUsd: 2835 },
      { period: "Nov", unheatedUsd: 6400, heatedUsd: 2900 },
    ],
    "1Y": [
      { period: "Dec '25", unheatedUsd: 5180, heatedUsd: 2390 },
      { period: "Feb '26", unheatedUsd: 5390, heatedUsd: 2480 },
      { period: "Apr '26", unheatedUsd: 5540, heatedUsd: 2550 },
      { period: "Jun '26", unheatedUsd: 5710, heatedUsd: 2620 },
      { period: "Aug '26", unheatedUsd: 5940, heatedUsd: 2715 },
      { period: "Oct '26", unheatedUsd: 6210, heatedUsd: 2835 },
      { period: "Nov '26", unheatedUsd: 6400, heatedUsd: 2900 },
    ],
    "3Y": [
      { period: "2024 Q1", unheatedUsd: 4250, heatedUsd: 2010 },
      { period: "2024 Q3", unheatedUsd: 4620, heatedUsd: 2170 },
      { period: "2025 Q1", unheatedUsd: 4980, heatedUsd: 2320 },
      { period: "2025 Q3", unheatedUsd: 5340, heatedUsd: 2465 },
      { period: "2026 Q1", unheatedUsd: 5720, heatedUsd: 2640 },
      { period: "2026 Q4", unheatedUsd: 6400, heatedUsd: 2900 },
    ],
  },
  "ceylon-ruby": {
    "3M": [
      { period: "Sep W1", unheatedUsd: 4380, heatedUsd: 2040 },
      { period: "Sep W3", unheatedUsd: 4420, heatedUsd: 2060 },
      { period: "Oct W1", unheatedUsd: 4470, heatedUsd: 2085 },
      { period: "Oct W3", unheatedUsd: 4510, heatedUsd: 2105 },
      { period: "Nov W1", unheatedUsd: 4560, heatedUsd: 2130 },
      { period: "Nov W4", unheatedUsd: 4600, heatedUsd: 2150 },
    ],
    "6M": [
      { period: "Jun", unheatedUsd: 4210, heatedUsd: 1960 },
      { period: "Jul", unheatedUsd: 4280, heatedUsd: 1995 },
      { period: "Aug", unheatedUsd: 4340, heatedUsd: 2020 },
      { period: "Sep", unheatedUsd: 4415, heatedUsd: 2055 },
      { period: "Oct", unheatedUsd: 4505, heatedUsd: 2100 },
      { period: "Nov", unheatedUsd: 4600, heatedUsd: 2150 },
    ],
    "1Y": [
      { period: "Dec '25", unheatedUsd: 3920, heatedUsd: 1840 },
      { period: "Feb '26", unheatedUsd: 4050, heatedUsd: 1895 },
      { period: "Apr '26", unheatedUsd: 4160, heatedUsd: 1940 },
      { period: "Jun '26", unheatedUsd: 4260, heatedUsd: 1985 },
      { period: "Aug '26", unheatedUsd: 4370, heatedUsd: 2035 },
      { period: "Oct '26", unheatedUsd: 4510, heatedUsd: 2105 },
      { period: "Nov '26", unheatedUsd: 4600, heatedUsd: 2150 },
    ],
    "3Y": [
      { period: "2024 Q1", unheatedUsd: 3350, heatedUsd: 1620 },
      { period: "2024 Q3", unheatedUsd: 3580, heatedUsd: 1710 },
      { period: "2025 Q1", unheatedUsd: 3810, heatedUsd: 1805 },
      { period: "2025 Q3", unheatedUsd: 4040, heatedUsd: 1900 },
      { period: "2026 Q1", unheatedUsd: 4290, heatedUsd: 2010 },
      { period: "2026 Q4", unheatedUsd: 4600, heatedUsd: 2150 },
    ],
  },
  alexandrite: {
    "3M": [
      { period: "Sep W1", unheatedUsd: 8650, heatedUsd: 0 },
      { period: "Sep W3", unheatedUsd: 8790, heatedUsd: 0 },
      { period: "Oct W1", unheatedUsd: 8940, heatedUsd: 0 },
      { period: "Oct W3", unheatedUsd: 9110, heatedUsd: 0 },
      { period: "Nov W1", unheatedUsd: 9260, heatedUsd: 0 },
      { period: "Nov W4", unheatedUsd: 9400, heatedUsd: 0 },
    ],
    "6M": [
      { period: "Jun", unheatedUsd: 8220, heatedUsd: 0 },
      { period: "Jul", unheatedUsd: 8410, heatedUsd: 0 },
      { period: "Aug", unheatedUsd: 8620, heatedUsd: 0 },
      { period: "Sep", unheatedUsd: 8820, heatedUsd: 0 },
      { period: "Oct", unheatedUsd: 9120, heatedUsd: 0 },
      { period: "Nov", unheatedUsd: 9400, heatedUsd: 0 },
    ],
    "1Y": [
      { period: "Dec '25", unheatedUsd: 7600, heatedUsd: 0 },
      { period: "Feb '26", unheatedUsd: 7890, heatedUsd: 0 },
      { period: "Apr '26", unheatedUsd: 8140, heatedUsd: 0 },
      { period: "Jun '26", unheatedUsd: 8380, heatedUsd: 0 },
      { period: "Aug '26", unheatedUsd: 8690, heatedUsd: 0 },
      { period: "Oct '26", unheatedUsd: 9110, heatedUsd: 0 },
      { period: "Nov '26", unheatedUsd: 9400, heatedUsd: 0 },
    ],
    "3Y": [
      { period: "2024 Q1", unheatedUsd: 6200, heatedUsd: 0 },
      { period: "2024 Q3", unheatedUsd: 6750, heatedUsd: 0 },
      { period: "2025 Q1", unheatedUsd: 7310, heatedUsd: 0 },
      { period: "2025 Q3", unheatedUsd: 7940, heatedUsd: 0 },
      { period: "2026 Q1", unheatedUsd: 8520, heatedUsd: 0 },
      { period: "2026 Q4", unheatedUsd: 9400, heatedUsd: 0 },
    ],
  },
  "cats-eye": {
    "3M": [
      { period: "Sep W1", unheatedUsd: 2240, heatedUsd: 0 },
      { period: "Sep W3", unheatedUsd: 2260, heatedUsd: 0 },
      { period: "Oct W1", unheatedUsd: 2290, heatedUsd: 0 },
      { period: "Oct W3", unheatedUsd: 2310, heatedUsd: 0 },
      { period: "Nov W1", unheatedUsd: 2330, heatedUsd: 0 },
      { period: "Nov W4", unheatedUsd: 2350, heatedUsd: 0 },
    ],
    "6M": [
      { period: "Jun", unheatedUsd: 2150, heatedUsd: 0 },
      { period: "Jul", unheatedUsd: 2190, heatedUsd: 0 },
      { period: "Aug", unheatedUsd: 2225, heatedUsd: 0 },
      { period: "Sep", unheatedUsd: 2260, heatedUsd: 0 },
      { period: "Oct", unheatedUsd: 2310, heatedUsd: 0 },
      { period: "Nov", unheatedUsd: 2350, heatedUsd: 0 },
    ],
    "1Y": [
      { period: "Dec '25", unheatedUsd: 2010, heatedUsd: 0 },
      { period: "Feb '26", unheatedUsd: 2080, heatedUsd: 0 },
      { period: "Apr '26", unheatedUsd: 2130, heatedUsd: 0 },
      { period: "Jun '26", unheatedUsd: 2180, heatedUsd: 0 },
      { period: "Aug '26", unheatedUsd: 2240, heatedUsd: 0 },
      { period: "Oct '26", unheatedUsd: 2305, heatedUsd: 0 },
      { period: "Nov '26", unheatedUsd: 2350, heatedUsd: 0 },
    ],
    "3Y": [
      { period: "2024 Q1", unheatedUsd: 1780, heatedUsd: 0 },
      { period: "2024 Q3", unheatedUsd: 1890, heatedUsd: 0 },
      { period: "2025 Q1", unheatedUsd: 1990, heatedUsd: 0 },
      { period: "2025 Q3", unheatedUsd: 2110, heatedUsd: 0 },
      { period: "2026 Q1", unheatedUsd: 2215, heatedUsd: 0 },
      { period: "2026 Q4", unheatedUsd: 2350, heatedUsd: 0 },
    ],
  },
};

export const VERIFIED_RECENT_TRADES: VerifiedTradeRecord[] = [
  {
    id: "TRD-9042",
    stone: "Cornflower Blue Sapphire",
    carat: "3.42 ct",
    treatment: "Unheated",
    origin: "Ratnapura",
    lab: "GIA",
    pricePerCtUsd: 4850,
    totalUsd: 16587,
    tradeType: "Live Auction",
    timeAgo: "2h ago",
  },
  {
    id: "TRD-9041",
    stone: "Lotus Padparadscha Oval",
    carat: "2.18 ct",
    treatment: "Unheated",
    origin: "Ratnapura",
    lab: "GRS",
    pricePerCtUsd: 6550,
    totalUsd: 14279,
    tradeType: "Direct Trade",
    timeAgo: "5h ago",
  },
  {
    id: "TRD-9039",
    stone: "Color-Change Alexandrite",
    carat: "1.92 ct",
    treatment: "Unheated",
    origin: "Okkampitiya",
    lab: "Gübelin",
    pricePerCtUsd: 9800,
    totalUsd: 18816,
    tradeType: "Live Auction",
    timeAgo: "9h ago",
  },
  {
    id: "TRD-9037",
    stone: "Elahera Crimson Ruby",
    carat: "2.85 ct",
    treatment: "Unheated",
    origin: "Elahera",
    lab: "GIA",
    pricePerCtUsd: 4420,
    totalUsd: 12597,
    tradeType: "Direct Trade",
    timeAgo: "1d ago",
  },
  {
    id: "TRD-9035",
    stone: "Honey Milk Cat's Eye",
    carat: "4.60 ct",
    treatment: "Unheated",
    origin: "Balangoda",
    lab: "NGJA",
    pricePerCtUsd: 2180,
    totalUsd: 10028,
    tradeType: "Fixed Price",
    timeAgo: "1d ago",
  },
  {
    id: "TRD-9032",
    stone: "Royal Blue Matched Pair",
    carat: "5.10 ct",
    treatment: "Heated",
    origin: "Ratnapura",
    lab: "GRS",
    pricePerCtUsd: 2350,
    totalUsd: 11985,
    tradeType: "Direct Trade",
    timeAgo: "2d ago",
  },
];

export const REGIONAL_HUB_PULSE: RegionalHubPulseItem[] = [
  {
    hub: "Ratnapura",
    sinhala: "රත්නපුර",
    role: "Primary Alluvial Mining Hub",
    leadStone: "Unheated Cornflower Blue & Padparadscha",
    supplyStatus: "Tight — Seasonal Monsoon Pit Slowdown",
    demandScore: 96,
    trendNote: "Tighter fresh Illam output supporting +4.8% firm bids on 3ct+ unheated blues.",
    accentColor: "#2878DB",
  },
  {
    hub: "Beruwala (China Fort)",
    sinhala: "බේරුවල · චීන කොටුව",
    role: "Precision Cutting & Export Bourse",
    leadStone: "Calibrated Sapphire Suites & Matched Pairs",
    supplyStatus: "Active — High International Buyer Desk Flow",
    demandScore: 91,
    trendNote: "Strong wholesale inquiries from Bangkok, Hong Kong, and Geneva buyers.",
    accentColor: "#E8CC6E",
  },
  {
    hub: "Elahera",
    sinhala: "ඇලහැර",
    role: "Highland Corundum & Spinel Belt",
    leadStone: "Crimson Rubies & Vivid Pink Spinels",
    supplyStatus: "Moderate — Selective High-Grade Finds",
    demandScore: 84,
    trendNote: "Rising collector appetite for clean natural spinels over 2.5 carats.",
    accentColor: "#EA3943",
  },
  {
    hub: "Okkampitiya",
    sinhala: "ඔක්කම්පිටිය",
    role: "Rare Phenomenal Stone Valley",
    leadStone: "Strong-Shift Color-Change Alexandrite",
    supplyStatus: "Scarce — Collector Competition Intense",
    demandScore: 94,
    trendNote: "Clean >2ct Ceylon Alexandrites achieving fastest auction clearance on CGX.",
    accentColor: "#16C784",
  },
  {
    hub: "Balangoda",
    sinhala: "බලන්ගොඩ",
    role: "Chrysoberyl & Cat's Eye Corridor",
    leadStone: "Milk & Honey Cat's Eye Cabochons",
    supplyStatus: "Steady — Consistent Artisanal Supply",
    demandScore: 79,
    trendNote: "Stable demand from Japanese and South Asian luxury buyers.",
    accentColor: "#D4AF37",
  },
];

export const GLOBAL_GEM_SHOWS: GemShowEvent[] = [
  {
    name: "FACETS Sri Lanka International Gem Show",
    city: "Colombo, Sri Lanka",
    dates: "January 2027",
    impact: "Peak Export",
    focus: "Direct Sri Lankan mine-to-market pavilions & NGJA buyer delegations",
  },
  {
    name: "Tucson AGTA & GJX GemFair",
    city: "Tucson, Arizona, USA",
    dates: "February 2027",
    impact: "Collector Benchmark",
    focus: "North American fine jewelers setting annual unheated sapphire pricing",
  },
  {
    name: "Bangkok Gems & Jewelry Fair",
    city: "Bangkok, Thailand",
    dates: "February / September",
    impact: "Wholesale Hub",
    focus: "Major Asian cutting, heated corundum & calibrated suite trading corridor",
  },
  {
    name: "Geneva Magnificent Jewels Auctions",
    city: "Geneva, Switzerland",
    dates: "May / November",
    impact: "Collector Benchmark",
    focus: "Sotheby's & Christie's museum-grade 10ct+ Ceylon Sapphire benchmark records",
  },
  {
    name: "Jewellery & Gem WORLD Hong Kong",
    city: "Hong Kong",
    dates: "September 2027",
    impact: "Peak Export",
    focus: "East Asian high-jewelry sourcing for Padparadscha, Ruby & Alexandrite",
  },
];

export const KEY_BUYER_CURRENCIES: {
  code: DisplayCurrency;
  corridor: string;
}[] = [
  { code: "LKR", corridor: "Sri Lanka Local Trade" },
  { code: "CHF", corridor: "Geneva / Zurich Vaults" },
  { code: "JPY", corridor: "Tokyo Luxury Buyers" },
  { code: "THB", corridor: "Bangkok Wholesale Hub" },
  { code: "HKD", corridor: "Hong Kong Auctions" },
  { code: "AED", corridor: "Dubai / GCC Corridors" },
  { code: "EUR", corridor: "Paris / Antwerp Jewelers" },
  { code: "GBP", corridor: "London Private Houses" },
];
