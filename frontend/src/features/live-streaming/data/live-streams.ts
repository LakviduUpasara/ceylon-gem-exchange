export interface LiveShowLot {
  id: string;
  lotNumber: string;
  name: string;
  weight: string;
  origin: string;
  grade: string;
  passport: string;
  currentBidUsd: number;
  askPriceUsd: number;
  bidsCount: number;
  image: string;
  status: "on_desk" | "up_next" | "sold";
}

export interface LiveDealerStream {
  id: string;
  title: string;
  shopSlug: string;
  shopName: string;
  shopInitials: string;
  shopAvatarBg: string;
  shopRating: number;
  shopReviews: number;
  location: string;
  viewers: number;
  hostName: string;
  language: string;
  activeLotId: string;
  lotsCount: number;
  coverImage: string;
  lots: LiveShowLot[];
}

export const LIVE_DEALER_STREAMS: LiveDealerStream[] = [
  {
    id: "ratna-crown-live",
    title: "Ratnapura Unheated Blue Sapphire & Padparadscha Desk Show",
    shopSlug: "ratna-crown-gems",
    shopName: "Ratna Crown Gems",
    shopInitials: "RC",
    shopAvatarBg: "from-[#0B43A8] to-[#071B38]",
    shopRating: 4.9,
    shopReviews: 148,
    location: "Ratnapura Studio, Sri Lanka",
    viewers: 412,
    hostName: "Nalin Jayasinghe (GIA Gemologist)",
    language: "English / සිංහල",
    activeLotId: "lot-401",
    lotsCount: 6,
    coverImage: "/images/gemstones/padparadscha-sapphire.jpg",
    lots: [
      {
        id: "lot-401",
        lotNumber: "LOT #401",
        name: "Lotus Padparadscha Sapphire",
        weight: "2.15 ct",
        origin: "Ratnapura · Unheated",
        grade: "AAA · GRS",
        passport: "CGX-LK-9104",
        currentBidUsd: 14200,
        askPriceUsd: 16500,
        bidsCount: 19,
        image: "/images/gemstones/padparadscha-sapphire.jpg",
        status: "on_desk",
      },
      {
        id: "lot-402",
        lotNumber: "LOT #402",
        name: "Royal Ceylon Blue Sapphire",
        weight: "5.42 ct",
        origin: "Ratnapura · Cornflower",
        grade: "AAA · GIA",
        passport: "CGX-LK-8841",
        currentBidUsd: 18500,
        askPriceUsd: 21000,
        bidsCount: 14,
        image: "/images/gemstones/royal-blue-sapphire.jpg",
        status: "up_next",
      },
    ],
  },
  {
    id: "balangoda-star-live",
    title: "Balangoda Cat's Eye & Rare Collector Chrysoberyl Live Trade",
    shopSlug: "balangoda-star-exports",
    shopName: "Balangoda Star Exports",
    shopInitials: "BS",
    shopAvatarBg: "from-[#A16207] to-[#1E293B]",
    shopRating: 4.8,
    shopReviews: 67,
    location: "Balangoda Gem Desk, Sri Lanka",
    viewers: 238,
    hostName: "Ruwan Bandara",
    language: "English / සිංහල",
    activeLotId: "lot-405",
    lotsCount: 5,
    coverImage: "/images/gemstones/cats-eye.jpg",
    lots: [
      {
        id: "lot-405",
        lotNumber: "LOT #405",
        name: "Balangoda Honey Cat's Eye",
        weight: "4.87 ct",
        origin: "Balangoda · Honey Milk",
        grade: "AA · NGJA",
        passport: "CGX-LK-5418",
        currentBidUsd: 9400,
        askPriceUsd: 11200,
        bidsCount: 11,
        image: "/images/gemstones/cats-eye.jpg",
        status: "on_desk",
      },
    ],
  },
  {
    id: "ceylon-precious-live",
    title: "Okkampitiya Color-Change Alexandrite & Elahera Ruby Night Vault",
    shopSlug: "ceylon-precious-vault",
    shopName: "Ceylon Precious Vault",
    shopInitials: "CP",
    shopAvatarBg: "from-[#087A60] to-[#042F2E]",
    shopRating: 4.9,
    shopReviews: 84,
    location: "Colombo World Trade Showroom",
    viewers: 589,
    hostName: "Dinesh Senanayake",
    language: "English / 日本語 / සිංහල",
    activeLotId: "lot-409",
    lotsCount: 8,
    coverImage: "/images/gemstones/ceylon-alexandrite.jpg",
    lots: [
      {
        id: "lot-409",
        lotNumber: "LOT #409",
        name: "Ceylon Color-Change Alexandrite",
        weight: "2.05 ct",
        origin: "Okkampitiya · 100% Shift",
        grade: "AAA · Gübelin",
        passport: "CGX-LK-6520",
        currentBidUsd: 21500,
        askPriceUsd: 24500,
        bidsCount: 24,
        image: "/images/gemstones/ceylon-alexandrite.jpg",
        status: "on_desk",
      },
      {
        id: "lot-410",
        lotNumber: "LOT #410",
        name: "Elahera Crimson Ruby",
        weight: "3.18 ct",
        origin: "Elahera · Pigeon Blood",
        grade: "AA+ · GIA",
        passport: "CGX-LK-7732",
        currentBidUsd: 12800,
        askPriceUsd: 14500,
        bidsCount: 9,
        image: "/images/gemstones/ceylon-ruby.jpg",
        status: "up_next",
      },
    ],
  },
];

export function getLiveStreamById(id: string): LiveDealerStream {
  return LIVE_DEALER_STREAMS.find((s) => s.id === id) ?? LIVE_DEALER_STREAMS[0];
}
