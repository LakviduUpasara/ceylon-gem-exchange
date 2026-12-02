import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GEM_LISTINGS } from "@/features/marketplace/data/gem-listings";
import { getGemDetailById, getRelatedGems } from "@/features/marketplace/data/gem-details";
import { GemProductDetailView } from "@/features/marketplace/components/GemProductDetailView";

interface GemDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return GEM_LISTINGS.map((gem) => ({ id: gem.id }));
}

export async function generateMetadata({ params }: GemDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const gem = getGemDetailById(id);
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
  const gem = getGemDetailById(id);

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
