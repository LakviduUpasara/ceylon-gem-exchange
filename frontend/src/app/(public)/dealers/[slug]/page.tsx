import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VERIFIED_DEALERS } from "@/features/dealers/data/dealers";
import { DealerStorefrontProfile } from "@/features/dealers/components/DealerStorefrontProfile";

interface DealerPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return VERIFIED_DEALERS.map((dealer) => ({ slug: dealer.slug }));
}

export async function generateMetadata({ params }: DealerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dealer = VERIFIED_DEALERS.find((d) => d.slug === slug);
  if (!dealer) {
    return { title: "Dealer Not Found | CGX" };
  }
  return {
    title: `${dealer.name} · Verified Sri Lankan Gem House | CGX`,
    description: `${dealer.tagline} License ${dealer.ngjaLicense}. Browse certified natural gemstones listed by ${dealer.name} on Ceylon Gem Exchange.`,
  };
}

async function DealerProfileResolver({ params }: DealerPageProps) {
  const { slug } = await params;
  const dealer = VERIFIED_DEALERS.find((d) => d.slug === slug);

  if (!dealer) {
    notFound();
  }

  return <DealerStorefrontProfile dealer={dealer} />;
}

export default function DealerProfilePage({ params }: DealerPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F6FA]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0B43A8] border-t-transparent" />
        </div>
      }
    >
      <DealerProfileResolver params={params} />
    </Suspense>
  );
}
