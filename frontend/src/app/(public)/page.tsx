import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeritageOrnament } from "@/components/common/HeritageOrnament";
import { CeylonHeroShowcase } from "@/components/hero/CeylonHeroShowcase";
import {
  ShieldCheck,
  Gavel,
  ArrowLeftRight,
  Clock,
  Users,
  Globe,
  Award,
  ArrowRight,
  MapPin,
  Building2,
  CheckCircle2,
} from "lucide-react";

const FEATURED_GEMS = [
  {
    id: "royal-ceylon-blue-sapphire-542",
    name: "Royal Ceylon Blue Sapphire",
    subtitle: "Unheated · Cornflower Velvet",
    origin: "Ratnapura, Sri Lanka",
    weight: "5.42 ct",
    price: 18500,
    grade: "AAA · GIA",
    passportId: "CGX-LK-8841",
    image: "/images/gemstones/royal-blue-sapphire.jpg",
    mode: "Direct Trade",
  },
  {
    id: "ceylon-padparadscha-215",
    name: "Lotus Padparadscha Sapphire",
    subtitle: "Unheated · Sunset Pink-Orange",
    origin: "Ratnapura, Sri Lanka",
    weight: "2.15 ct",
    price: 14200,
    grade: "AAA · GRS",
    passportId: "CGX-LK-9104",
    image: "/images/gemstones/padparadscha-sapphire.jpg",
    mode: "Live Auction",
  },
  {
    id: "elahera-pigeon-blood-ruby-318",
    name: "Elahera Crimson Ruby",
    subtitle: "Natural · Vivid Pigeon Blood",
    origin: "Elahera, Sri Lanka",
    weight: "3.18 ct",
    price: 12800,
    grade: "AA+ · GIA",
    passportId: "CGX-LK-7732",
    image: "/images/gemstones/ceylon-ruby.jpg",
    mode: "Fixed Price",
  },
  {
    id: "okkampitiya-alexandrite-205",
    name: "Ceylon Color-Change Alexandrite",
    subtitle: "100% Shift · Teal to Royal Violet",
    origin: "Okkampitiya, Sri Lanka",
    weight: "2.05 ct",
    price: 22000,
    grade: "AAA · Gübelin",
    passportId: "CGX-LK-6520",
    image: "/images/gemstones/ceylon-alexandrite.jpg",
    mode: "Direct Trade",
  },
];

const LIVE_AUCTIONS = [
  {
    id: "lot-401",
    lotNumber: "LOT #401",
    name: "Padparadscha Sapphire 2.15 ct",
    origin: "Ratnapura · Unheated",
    currentBid: 14200,
    bids: 19,
    endsIn: "01h 18m 42s",
    image: "/images/gemstones/padparadscha-sapphire.jpg",
    hot: true,
  },
  {
    id: "lot-402",
    lotNumber: "LOT #402",
    name: "Balangoda Cat's Eye 4.87 ct",
    origin: "Balangoda · Honey Milk",
    currentBid: 9400,
    bids: 11,
    endsIn: "02h 45m 10s",
    image: "/images/gemstones/cats-eye.jpg",
    hot: true,
  },
  {
    id: "lot-403",
    lotNumber: "LOT #403",
    name: "Ceylon Alexandrite 2.05 ct",
    origin: "Okkampitiya · Strong Shift",
    currentBid: 21500,
    bids: 24,
    endsIn: "00h 42m 15s",
    image: "/images/gemstones/ceylon-alexandrite.jpg",
    hot: true,
  },
];

const REGIONS = [
  { name: "Ratnapura", sinhala: "රත්නපුර", specialty: "Royal Blue & Padparadscha Sapphires" },
  { name: "Elahera", sinhala: "ඇලහැර", specialty: "Vivid Crimson Rubies & Star Sapphires" },
  { name: "Balangoda", sinhala: "බලන්ගොඩ", specialty: "Honey-Gold Cat's Eye Chrysoberyl" },
  { name: "Okkampitiya", sinhala: "ඔක්කම්පිටිය", specialty: "Rare Color-Change Alexandrite" },
];

export default function HomePage() {
  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ═══════════════════ ROTATING CEYLON GEM & SRI LANKA MAP HERO ═══════════════════ */}
      <CeylonHeroShowcase />

      {/* ═══════════════════ CURATED VAULT — FEATURED GEMS ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
              Curated Ceylon Vault
            </p>
            <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
              Investment-Grade Natural Gemstones
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B43A8] hover:text-[#2878DB] transition-colors"
          >
            View all vault listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_GEMS.map((gem) => (
            <Link
              key={gem.id}
              href="/marketplace"
              className="group overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040F21]">
                <Image
                  src={gem.image}
                  alt={gem.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/80 via-transparent to-transparent" />

                <div className="absolute top-3 left-3">
                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#040F21]/80 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#E8CC6E] backdrop-blur-sm">
                    {gem.mode}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#040F21]/80 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                    <ShieldCheck className="h-3 w-3 text-[#16C784]" />
                    {gem.grade}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/90">
                  <span className="cgx-numeric font-semibold">{gem.weight}</span>
                  <span className="cgx-numeric text-[#B8D5F5]">{gem.passportId}</span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-serif-luxury text-lg font-semibold text-[#071B38] group-hover:text-[#0B43A8] transition-colors">
                  {gem.name}
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">{gem.subtitle}</p>
                <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#3B4E6B]">
                  <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {gem.origin}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F2] pt-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#64748B]">Price</p>
                    <p className="cgx-numeric text-lg font-bold text-[#071B38]">
                      ${gem.price.toLocaleString()}
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#0B43A8]/8 px-3 py-1.5 text-xs font-semibold text-[#0B43A8] group-hover:bg-[#0B43A8] group-hover:text-white transition-colors">
                    Inspect
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════ LIVE VIDEO AUCTION FLOOR ═══════════════════ */}
      <section className="relative bg-[#071B38] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EA3943]/40 bg-[#EA3943]/15 px-3 py-1">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EA3943] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EA3943]" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF8A90]">
                  Live Video Auction Floor
                </span>
              </div>
              <h2 className="cgx-heading-lg mt-3 text-white">
                Authoritative Real-Time Bidding
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#B8D5F5]">
                Low-latency LiveKit studio video paired with an atomic PostgreSQL bidding engine.
                Every bid is validated server-side with automatic winner reservation.
              </p>
            </div>
            <Link href="/auctions">
              <Button
                variant="outline"
                className="border-[#D4AF37]/40 bg-transparent text-[#E8CC6E] hover:bg-[#D4AF37]/10 hover:text-[#E8CC6E]"
              >
                <Gavel className="h-4 w-4" />
                Enter Auction Room
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {LIVE_AUCTIONS.map((lot) => (
              <Link
                key={lot.id}
                href="/auctions"
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#040F21] transition-all hover:border-[#D4AF37]/50 hover:shadow-2xl"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={lot.image}
                    alt={lot.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040F21] via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="cgx-numeric rounded bg-[#040F21]/85 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#E8CC6E] backdrop-blur">
                      {lot.lotNumber}
                    </span>
                    <span className="rounded bg-[#EA3943] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      LIVE
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-serif-luxury text-lg font-semibold text-white group-hover:text-[#E8CC6E] transition-colors">
                    {lot.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#8FA6C7]">{lot.origin}</p>

                  <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#8FA6C7]">
                        Current Bid
                      </p>
                      <p className="cgx-numeric text-xl font-bold text-[#E8CC6E]">
                        ${lot.currentBid.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center justify-end gap-1 cgx-numeric text-xs font-semibold text-white">
                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {lot.endsIn}
                      </p>
                      <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-[#8FA6C7]">
                        <Users className="h-3 w-3" />
                        {lot.bids} verified bids
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SRI LANKAN HERITAGE EDITORIAL ═══════════════════ */}
      <section className="bg-[#FAF8F4] py-22 text-[#071B38]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Editorial Photograph */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/35 shadow-2xl">
                <div className="relative aspect-[4/3] w-full bg-[#071B38]">
                  <Image
                    src="/images/heritage/ratnapura-heritage.jpg"
                    alt="Ratnapura Sri Lanka gemstone heritage and artisanal sapphire craftsmanship"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8CC6E]">
                        Ratna Deepa · Island of Gems
                      </p>
                      <p className="font-serif-luxury mt-1 text-xl font-semibold">
                        2,500 Years of Royal Provenance
                      </p>
                    </div>
                    <span className="rounded-lg border border-[#D4AF37]/40 bg-[#040F21]/75 px-3 py-1.5 text-xs font-semibold text-[#E8CC6E] backdrop-blur">
                      ශ්‍රී ලංකාව
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Heritage Story & Regions */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#087A60]">
                Sri Lankan Cultural Provenance
              </p>
              <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
                From Ancient Ratnapura Pits to International Collectors
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#3B4E6B] sm:text-base">
                Known in ancient chronicles as <em>Ratna Deepa</em> — the Island of Gems — Sri
                Lanka has graced royal crowns and fine jewelry houses for millennia. CGX preserves
                this artisanal lineage with verifiable mine-to-market Digital Gem Passports and
                ethical Sri Lankan dealer networks.
              </p>

              <HeritageOrnament className="my-7 justify-start" />

              <div className="grid gap-3.5 sm:grid-cols-2">
                {REGIONS.map((region) => (
                  <div
                    key={region.name}
                    className="rounded-xl border border-[#E2E8F2] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-serif-luxury text-base font-semibold text-[#071B38]">
                        {region.name}
                      </p>
                      <span className="text-xs font-medium text-[#D4AF37]">{region.sinhala}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{region.specialty}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ DUAL PORTALS: BUYER & SELLER ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
            Built for Both Sides of the Trade
          </p>
          <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
            Dedicated Workspaces for Buyers &amp; Sellers
          </h2>
          <HeritageOrnament className="mt-5" />
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Buyer Portal Card */}
          <div className="rounded-2xl border border-[#E2E8F2] bg-white p-8 shadow-sm">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0B43A8]/10 px-3.5 py-1 text-xs font-semibold text-[#0B43A8]">
              <Globe className="h-3.5 w-3.5" />
              International Buyers &amp; Collectors
            </div>
            <h3 className="font-serif-luxury mt-4 text-2xl font-semibold text-[#071B38]">
              Trade with Complete Transparency
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#3B4E6B]">
              {[
                "Direct price negotiation with verified Sri Lankan dealers",
                "Real-time bidding in LiveKit studio auctions",
                "Atomic inventory reservation locked straight into your cart",
                "Verified Digital Gem Passport & lab certificate chain",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B43A8]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register">
                <Button className="bg-[#0B43A8] text-white hover:bg-[#2878DB]">
                  Join as Buyer
                </Button>
              </Link>
              <Link href="/buyer/dashboard">
                <Button variant="outline">Preview Buyer Portal</Button>
              </Link>
            </div>
          </div>

          {/* Seller Business Portal Card */}
          <div className="rounded-2xl border border-[#087A60]/25 bg-gradient-to-br from-[#071B38] to-[#0D2B4F] p-8 text-white shadow-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold text-[#E8CC6E]">
              <Building2 className="h-3.5 w-3.5" />
              Sri Lankan Dealers &amp; Exporters
            </div>
            <h3 className="font-serif-luxury mt-4 text-2xl font-semibold text-white">
              Multi-Tenant Seller Workspaces
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#CBD9EE]">
              {[
                "Invite employees with custom roles & USD trading approval limits",
                "Host live video auctions & approve negotiated trades atomically",
                "Issue QR-linked Digital Gem Passports for every unique stone",
                "Manage international invoices, shipments & export documentation",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C784]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register">
                <Button variant="gold" className="font-bold">
                  Register Gem Business
                </Button>
              </Link>
              <Link href="/seller/lanka-gems/dashboard">
                <Button
                  variant="outline"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  Preview Seller Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Institutional Capabilities Row */}
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: ArrowLeftRight,
              title: "Atomic Trade Approvals",
              desc: "Seller approval, stone reservation, price lock & buyer cart creation happen in one safe transaction.",
            },
            {
              icon: ShieldCheck,
              title: "Verified Provenance",
              desc: "Every seller business, gem license, and lab certificate is reviewed through centralized administration.",
            },
            {
              icon: Award,
              title: "Global Export Support",
              desc: "Built for physical cross-border gemstone trade with structured export documents & dispute protection.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-xl border border-[#E2E8F2] bg-white p-6 shadow-xs"
            >
              <Icon className="h-5 w-5 text-[#0B43A8]" />
              <h4 className="mt-3 font-semibold text-[#071B38]">{title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
