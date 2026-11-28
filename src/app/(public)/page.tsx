import Link from "next/link";
import { ShieldCheck, Gavel, ArrowLeftRight, Gem } from "lucide-react";

const PILLARS = [
  {
    icon: Gem,
    title: "Verified Ceylon Gemstones",
    description:
      "Multi-vendor marketplace with Gem Passports, lab certificates, and provenance tracking.",
  },
  {
    icon: ArrowLeftRight,
    title: "Direct Trading & Negotiation",
    description:
      "Atomic trading approvals, inventory reservation, and automated buyer cart lock-in.",
  },
  {
    icon: Gavel,
    title: "Live Video Auctions",
    description:
      "Low-latency WebRTC video paired with an authoritative PostgreSQL bidding engine.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Seller Workspaces",
    description:
      "Role-based team access, trading approval limits, and international export workflows.",
  },
];

export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center rounded-full border border-[var(--cgx-gold)]/40 bg-[var(--cgx-gold)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--cgx-midnight)]">
          Ceylon Gem Exchange • By FUTUREYS
        </span>
        <h1 className="cgx-heading-xl mt-5 text-[var(--cgx-midnight)]">
          Connecting Ceylon Gems to the World.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
          A global multi-vendor physical gemstone marketplace uniting Sri Lankan dealers,
          exporters, collectors, and international buyers with real-time auctions, direct
          negotiation, and Digital Gem Passports.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/marketplace"
            className="rounded-md bg-[var(--cgx-sapphire)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--cgx-royal-blue)] transition-colors"
          >
            Explore Marketplace
          </Link>
          <Link
            href="/auctions"
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            Live Auctions
          </Link>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <Icon className="h-5 w-5 text-[var(--cgx-sapphire)]" />
              <h2 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
