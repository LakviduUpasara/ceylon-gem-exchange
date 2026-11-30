export type DealerTier = "Master Vault House" | "Premier Exporter" | "Mine Direct House";

export interface DealerFeaturedStone {
  name: string;
  weight: string;
  priceUsd: number;
  image: string;
  grade: string;
}

export interface VerifiedDealer {
  slug: string;
  name: string;
  sinhalaName: string;
  initials: string;
  avatarBg: string;
  tier: DealerTier;
  establishedYear: number;
  city: string;
  region: "Ratnapura" | "Colombo" | "Beruwala" | "Elahera" | "Balangoda";
  ngjaLicense: string;
  rating: number;
  reviewCount: number;
  completedTrades: number;
  activeListings: number;
  responseTime: string;
  tagline: string;
  bio: string;
  specialties: string[];
  labs: string[];
  languages: string[];
  exportCorridors: string[];
  coverImage: string;
  liveStreamId?: string;
  liveViewers?: number;
  featuredStones: DealerFeaturedStone[];
}

export const VERIFIED_DEALERS: VerifiedDealer[] = [
  {
    slug: "ratna-crown-gems",
    name: "Ratna Crown Gems",
    sinhalaName: "රත්න ක්‍රවුන් මැණික් මන්දිරය",
    initials: "RC",
    avatarBg: "from-[#0B43A8] to-[#071B38]",
    tier: "Master Vault House",
    establishedYear: 1978,
    city: "Ratnapura, Sri Lanka",
    region: "Ratnapura",
    ngjaLicense: "NGJA-EXP-7804",
    rating: 4.9,
    reviewCount: 148,
    completedTrades: 612,
    activeListings: 34,
    responseTime: "< 15 min",
    tagline: "Three generations of unheated Ratnapura Cornflower Blue & Lotus Padparadscha Sapphires.",
    bio: "Founded in the heart of Ratnapura in 1978, Ratna Crown Gems operates family-owned artisanal pits and an in-house GIA-trained gemological desk. Every investment stone ships with independent international laboratory certification and full origin documentation.",
    specialties: ["Blue Sapphire", "Padparadscha Sapphire", "Yellow Sapphire", "Star Sapphire"],
    labs: ["GIA", "GRS", "Gübelin", "NGJA"],
    languages: ["English", "සිංහල", "日本語"],
    exportCorridors: ["Switzerland", "Japan", "USA", "UAE", "Hong Kong"],
    coverImage: "/images/gemstones/royal-blue-sapphire.jpg",
    liveStreamId: "ratna-crown-live",
    liveViewers: 412,
    featuredStones: [
      {
        name: "Royal Ceylon Blue Sapphire",
        weight: "5.42 ct",
        priceUsd: 18500,
        image: "/images/gemstones/royal-blue-sapphire.jpg",
        grade: "AAA · GIA",
      },
      {
        name: "Lotus Padparadscha",
        weight: "2.15 ct",
        priceUsd: 14200,
        image: "/images/gemstones/padparadscha-sapphire.jpg",
        grade: "AAA · GRS",
      },
    ],
  },
  {
    slug: "ceylon-precious-vault",
    name: "Ceylon Precious Vault",
    sinhalaName: "සෙයිලෝන් ප්‍රෙෂස් වෝල්ට්",
    initials: "CP",
    avatarBg: "from-[#087A60] to-[#042F2E]",
    tier: "Master Vault House",
    establishedYear: 1991,
    city: "Colombo World Trade Center",
    region: "Colombo",
    ngjaLicense: "NGJA-EXP-9118",
    rating: 4.9,
    reviewCount: 84,
    completedTrades: 428,
    activeListings: 27,
    responseTime: "< 10 min",
    tagline: "Institutional collector vault specializing in rare Okkampitiya Alexandrite & Elahera Rubies.",
    bio: "Headquartered at Colombo's World Trade Center with private viewing rooms for international buyers, Ceylon Precious Vault curates rare phenomenal stones — specializing in strong color-change Alexandrite, pigeon-blood rubies, and investment sapphires above 5 carats.",
    specialties: ["Alexandrite", "Ruby", "Blue Sapphire", "Taaffeite"],
    labs: ["Gübelin", "SSEF", "GIA", "GRS"],
    languages: ["English", "日本語", "සිංහල", "Deutsch"],
    exportCorridors: ["Switzerland", "Japan", "UK", "Singapore", "USA"],
    coverImage: "/images/gemstones/ceylon-alexandrite.jpg",
    liveStreamId: "ceylon-precious-live",
    liveViewers: 589,
    featuredStones: [
      {
        name: "Color-Change Alexandrite",
        weight: "2.05 ct",
        priceUsd: 21500,
        image: "/images/gemstones/ceylon-alexandrite.jpg",
        grade: "AAA · Gübelin",
      },
      {
        name: "Elahera Crimson Ruby",
        weight: "3.18 ct",
        priceUsd: 12800,
        image: "/images/gemstones/ceylon-ruby.jpg",
        grade: "AA+ · GIA",
      },
    ],
  },
  {
    slug: "serendib-heritage-gems",
    name: "Serendib Heritage Gems",
    sinhalaName: "සෙරන්ඩිබ් හෙරිටේජ් ජෙම්ස්",
    initials: "SH",
    avatarBg: "from-[#B45309] to-[#451A03]",
    tier: "Premier Exporter",
    establishedYear: 1986,
    city: "Ratnapura & Colombo",
    region: "Ratnapura",
    ngjaLicense: "NGJA-EXP-8642",
    rating: 5.0,
    reviewCount: 96,
    completedTrades: 374,
    activeListings: 22,
    responseTime: "< 20 min",
    tagline: "Boutique specialists in unheated Lotus Padparadscha & pastel Ceylon sapphires for fine jewelry houses.",
    bio: "Recognized by bespoke Parisian and Tokyo jewelers for immaculate pastel color matching, Serendib Heritage Gems focuses exclusively on untreated Padparadscha, peach, and vivid pink sapphires cut for maximum daylight fire.",
    specialties: ["Padparadscha Sapphire", "Pink Sapphire", "Blue Sapphire", "Spinel"],
    labs: ["GRS", "GIA", "SSEF"],
    languages: ["English", "Français", "සිංහල"],
    exportCorridors: ["France", "Japan", "Switzerland", "USA"],
    coverImage: "/images/gemstones/padparadscha-sapphire.jpg",
    featuredStones: [
      {
        name: "Sunset Padparadscha",
        weight: "2.15 ct",
        priceUsd: 14200,
        image: "/images/gemstones/padparadscha-sapphire.jpg",
        grade: "AAA · GRS",
      },
      {
        name: "Velvet Cornflower Sapphire",
        weight: "4.10 ct",
        priceUsd: 15800,
        image: "/images/gemstones/royal-blue-sapphire.jpg",
        grade: "AAA · GIA",
      },
    ],
  },
  {
    slug: "balangoda-star-exports",
    name: "Balangoda Star Exports",
    sinhalaName: "බලන්ගොඩ ස්ටාර් එක්ස්පෝට්ස්",
    initials: "BS",
    avatarBg: "from-[#A16207] to-[#1E293B]",
    tier: "Mine Direct House",
    establishedYear: 1995,
    city: "Balangoda, Sabaragamuwa",
    region: "Balangoda",
    ngjaLicense: "NGJA-EXP-9521",
    rating: 4.8,
    reviewCount: 67,
    completedTrades: 289,
    activeListings: 19,
    responseTime: "< 25 min",
    tagline: "Direct mine-to-collector specialists in Balangoda 'Milk & Honey' Cat's Eye Chrysoberyl.",
    bio: "Operating directly along the Balangoda–Rakwana gem belt, Balangoda Star Exports works side-by-side with local mining cooperatives under the traditional Hawal system — offering fine cabochon Cat's Eyes, Star Sapphires, and golden chrysoberyls.",
    specialties: ["Cat's Eye Chrysoberyl", "Star Sapphire", "Chrysoberyl", "Tourmaline"],
    labs: ["NGJA", "GIA", "GRS"],
    languages: ["English", "සිංහල", "தமிழ்"],
    exportCorridors: ["Japan", "India", "Thailand", "Singapore", "UAE"],
    coverImage: "/images/gemstones/cats-eye.jpg",
    liveStreamId: "balangoda-star-live",
    liveViewers: 238,
    featuredStones: [
      {
        name: "Balangoda Honey Cat's Eye",
        weight: "4.87 ct",
        priceUsd: 9400,
        image: "/images/gemstones/cats-eye.jpg",
        grade: "AA · NGJA",
      },
      {
        name: "Golden Chrysoberyl Oval",
        weight: "3.60 ct",
        priceUsd: 5200,
        image: "/images/hero/ceylon-gemstones-trove.jpg",
        grade: "AA+ · GIA",
      },
    ],
  },
  {
    slug: "elahera-royal-mines",
    name: "Elahera Royal Mines",
    sinhalaName: "ඇලහැර රෝයල් මයින්ස්",
    initials: "ER",
    avatarBg: "from-[#9F1239] to-[#4C0519]",
    tier: "Mine Direct House",
    establishedYear: 1982,
    city: "Elahera, Matale District",
    region: "Elahera",
    ngjaLicense: "NGJA-EXP-8209",
    rating: 4.8,
    reviewCount: 112,
    completedTrades: 451,
    activeListings: 29,
    responseTime: "< 30 min",
    tagline: "Highland corundum specialists sourcing vivid Elahera Crimson Rubies & electric Spinels.",
    bio: "With over four decades of licensed extraction and sorting in Sri Lanka's highland Elahera gem belt, Elahera Royal Mines supplies natural unheated rubies, neon pink-red spinels, and deep velvety sapphires directly to international workshops.",
    specialties: ["Ruby", "Spinel", "Star Ruby", "Blue Sapphire"],
    labs: ["GIA", "GRS", "NGJA"],
    languages: ["English", "සිංහල"],
    exportCorridors: ["Thailand", "Hong Kong", "USA", "Germany", "UAE"],
    coverImage: "/images/gemstones/ceylon-ruby.jpg",
    featuredStones: [
      {
        name: "Elahera Crimson Ruby",
        weight: "3.18 ct",
        priceUsd: 12800,
        image: "/images/gemstones/ceylon-ruby.jpg",
        grade: "AA+ · GIA",
      },
      {
        name: "Vivid Cobalt-Pink Spinel",
        weight: "2.94 ct",
        priceUsd: 6400,
        image: "/images/hero/ceylon-gemstones-trove.jpg",
        grade: "AAA · GRS",
      },
    ],
  },
  {
    slug: "beruwala-china-fort-lapidary",
    name: "Beruwala China Fort Lapidary",
    sinhalaName: "බේරුවල චීන කොටුව මැණික් ආයතනය",
    initials: "BC",
    avatarBg: "from-[#1D4ED8] to-[#0F172A]",
    tier: "Premier Exporter",
    establishedYear: 1974,
    city: "China Fort, Beruwala",
    region: "Beruwala",
    ngjaLicense: "NGJA-EXP-7415",
    rating: 4.9,
    reviewCount: 134,
    completedTrades: 790,
    activeListings: 46,
    responseTime: "< 15 min",
    tagline: "Historic China Fort precision-cutting atelier & global wholesale export house.",
    bio: "Situated in Sri Lanka's world-renowned Beruwala gem bourse for over 50 years, China Fort Lapidary pairs master Sri Lankan precision faceting with calibrated luxury jewelry suites, royal blue matched pairs, and insured global export logistics.",
    specialties: ["Blue Sapphire", "Yellow Sapphire", "Hessonite", "Moonstone"],
    labs: ["GIA", "GRS", "NGJA"],
    languages: ["English", "සිංහල", "தமிழ்", "العربية"],
    exportCorridors: ["UAE", "Saudi Arabia", "Thailand", "Hong Kong", "UK", "USA"],
    coverImage: "/images/hero/ceylon-high-jewelry.jpg",
    featuredStones: [
      {
        name: "Matched Royal Blue Pair",
        weight: "6.20 ct (Pair)",
        priceUsd: 19400,
        image: "/images/gemstones/royal-blue-sapphire.jpg",
        grade: "AAA · GIA",
      },
      {
        name: "Ceylon High-Jewelry Suite",
        weight: "8.85 ct",
        priceUsd: 26500,
        image: "/images/hero/ceylon-high-jewelry.jpg",
        grade: "AAA · GRS",
      },
    ],
  },
];

export const DEALER_KYB_STEPS = [
  {
    step: "01",
    title: "NGJA License Verification",
    description:
      "Every Sri Lankan merchant must hold an active National Gem & Jewellery Authority (NGJA) trading & export license verified against official registry records.",
  },
  {
    step: "02",
    title: "Physical Studio & KYB Audit",
    description:
      "We verify business registration, physical gem desk address in Ratnapura, Beruwala, Colombo, or regional hubs, and beneficial ownership identity (KYB/KYC).",
  },
  {
    step: "03",
    title: "Lab-First Listing Standards",
    description:
      "Investment stones must disclose heated/unheated status truthfully and carry verifiable GIA, GRS, Gübelin, SSEF, or NGJA reports before publication.",
  },
  {
    step: "04",
    title: "Escrow & Insured Fulfillment",
    description:
      "Buyer funds remain protected in CGX escrow until insured global delivery and post-arrival inspection confirm the stone matches its Digital Gem Passport.",
  },
];
