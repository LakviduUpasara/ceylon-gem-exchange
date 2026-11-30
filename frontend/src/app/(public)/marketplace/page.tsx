import { Suspense } from "react";
import type { Metadata } from "next";
import { MarketplaceCatalog } from "@/features/marketplace/components/MarketplaceCatalog";

export const metadata: Metadata = {
  title: "Ceylon Gem Marketplace",
  description:
    "Explore certified Sri Lankan gemstones priced in 16 global currencies with live exchange rates.",
};

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#CBD6E6] border-t-[#0B43A8]" />
        </div>
      }
    >
      <MarketplaceCatalog />
    </Suspense>
  );
}
