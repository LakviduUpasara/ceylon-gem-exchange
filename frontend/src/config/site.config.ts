export const siteConfig = {
  name: "Ceylon Gem Exchange",
  shortName: "CGX",
  title: "Ceylon Gem Exchange | Sri Lanka Gem Marketplace & Live Auctions",
  description:
    "Global multi-vendor physical gemstone trading marketplace connecting Sri Lankan gemstone dealers, exporters, collectors, and international buyers.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/images/hero/cgx-og.jpg",
  keywords: [
    "Ceylon Sapphire",
    "Sri Lanka Gemstones",
    "Gemstone Marketplace",
    "Live Gem Auctions",
    "Gem Passport",
    "Ceylon Gem Exchange",
  ],
  creator: "FUTUREYS",
} as const;
