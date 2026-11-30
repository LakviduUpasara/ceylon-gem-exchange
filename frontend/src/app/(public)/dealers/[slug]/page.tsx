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

export default async function DealerProfilePage({ params }: DealerPageProps) {
  const { slug } = await params;
  const dealer = VERIFIED_DEALERS.find((d) => d.slug === slug);

  if (!dealer) {
    notFound();
  }

  return <DealerStorefrontProfile dealer={dealer} />;
}
