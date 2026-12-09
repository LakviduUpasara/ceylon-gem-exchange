import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ApiResponse, SellerGemListing } from "@cgx/shared";
import { GEM_LISTINGS } from "@/features/marketplace/data/gem-listings";
import {
  buildGemDetailFromSellerListing,
  getGemDetailById,
  getRelatedGems,
  type GemProductDetail,
} from "@/features/marketplace/data/gem-details";
import { GemProductDetailView } from "@/features/marketplace/components/GemProductDetailView";
import { getPublicEnv } from "@/config/env";

interface GemDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return GEM_LISTINGS.map((gem) => ({ id: gem.id }));
}

async function resolveGemById(id: string): Promise<GemProductDetail | null> {
  const staticGem = getGemDetailById(id);
  if (staticGem) return staticGem;

  try {
    const { NEXT_PUBLIC_API_URL } = getPublicEnv();
    const res = await fetch(
      `${NEXT_PUBLIC_API_URL.replace(/\/$/, "")}/listings/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ listing: SellerGemListing }>;
    if (!json.success || !json.data.listing) return null;
    return buildGemDetailFromSellerListing(json.data.listing);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: GemDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const gem = await resolveGemById(id);
  if (!gem) {
    return { title: "Gemstone Not Found | CGX" };
  }
  return {
    title: `${gem.name} (${gem.weight}) · ${gem.origin} | CGX`,
    description: `${gem.headline}. Inspect studio photos, 360° video, gemological specs, lab passport ${gem.passport}, and verified reviews on Ceylon Gem Exchange.`,
  };
}

async function GemDetailResolver({ params }: GemDetailPageProps) {
  const { id } = await params;
  const gem = await resolveGemById(id);

  if (!gem) {
    notFound();
  }

  const relatedGems = getRelatedGems(gem.id, gem.type, 4);
  return <GemProductDetailView gem={gem} relatedGems={relatedGems} />;
}

export default function GemDetailPage({ params }: GemDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F6FA]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0B43A8] border-t-transparent" />
        </div>
      }
    >
      <GemDetailResolver params={params} />
    </Suspense>
  );
}
