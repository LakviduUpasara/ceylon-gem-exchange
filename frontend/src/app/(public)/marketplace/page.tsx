import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Heart,
  MapPin,
  QrCode,
  Gavel,
} from "lucide-react";

const GEM_LISTINGS = [
  {
    id: "royal-blue-sapphire-542",
    name: "Royal Ceylon Blue Sapphire",
    weight: "5.42 ct",
    price: 18500,
    origin: "Ratnapura",
    type: "Sapphire",
    grade: "AAA · GIA",
    passport: "CGX-LK-8841",
    image: "/images/gemstones/royal-blue-sapphire.jpg",
    bids: 0,
  },
  {
    id: "padparadscha-215",
    name: "Lotus Padparadscha Sapphire",
    weight: "2.15 ct",
    price: 14200,
    origin: "Ratnapura",
    type: "Padparadscha",
    grade: "AAA · GRS",
    passport: "CGX-LK-9104",
    image: "/images/gemstones/padparadscha-sapphire.jpg",
    bids: 19,
  },
  {
    id: "elahera-ruby-318",
    name: "Elahera Crimson Ruby",
    weight: "3.18 ct",
    price: 12800,
    origin: "Elahera",
    type: "Ruby",
    grade: "AA+ · GIA",
    passport: "CGX-LK-7732",
    image: "/images/gemstones/ceylon-ruby.jpg",
    bids: 0,
  },
  {
    id: "ceylon-alexandrite-205",
    name: "Ceylon Color-Change Alexandrite",
    weight: "2.05 ct",
    price: 22000,
    origin: "Okkampitiya",
    type: "Alexandrite",
    grade: "AAA · Gübelin",
    passport: "CGX-LK-6520",
    image: "/images/gemstones/ceylon-alexandrite.jpg",
    bids: 24,
  },
  {
    id: "balangoda-cats-eye-487",
    name: "Balangoda Honey Cat's Eye",
    weight: "4.87 ct",
    price: 9400,
    origin: "Balangoda",
    type: "Cat's Eye",
    grade: "AA · NGJA",
    passport: "CGX-LK-5418",
    image: "/images/gemstones/cats-eye.jpg",
    bids: 11,
  },
  {
    id: "velvet-sapphire-410",
    name: "Unheated Velvet Blue Sapphire",
    weight: "4.10 ct",
    price: 15600,
    origin: "Ratnapura",
    type: "Sapphire",
    grade: "AAA · GIA",
    passport: "CGX-LK-8922",
    image: "/images/gemstones/royal-blue-sapphire.jpg",
    bids: 0,
  },
];

const GEM_TYPES = [
  "All Gemstones",
  "Blue Sapphire",
  "Padparadscha",
  "Ruby",
  "Alexandrite",
  "Cat's Eye",
  "Spinel",
];

const ORIGINS = ["Ratnapura", "Elahera", "Balangoda", "Okkampitiya", "Meetiyagoda"];

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Editorial Top Banner */}
      <div className="border-b border-[#D4AF37]/20 bg-[#071B38] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CC6E]">
                Verified Physical Vault
              </p>
              <h1 className="cgx-heading-lg mt-2 text-white">Ceylon Gem Marketplace</h1>
              <p className="mt-1.5 text-sm text-[#B8D5F5]">
                Explore certified Sri Lankan stones ready for fixed-price purchase, direct trade, or
                live bidding.
              </p>
            </div>

            <div className="flex w-full items-center gap-3 lg:w-auto">
              <div className="relative flex-1 lg:w-80">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA6C7]" />
                <Input
                  className="h-11 border-white/15 bg-[#040F21] pl-10 text-white placeholder:text-[#8FA6C7]"
                  placeholder="Search sapphire, origin, passport ID..."
                />
              </div>
              <Button
                variant="outline"
                className="h-11 border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {GEM_TYPES.map((type, idx) => (
              <button
                key={type}
                type="button"
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  idx === 0
                    ? "bg-[#D4AF37] text-[#071B38]"
                    : "border border-white/15 bg-white/5 text-[#CBD9EE] hover:border-[#D4AF37]/40 hover:text-white"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar Filters */}
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-32 space-y-6 rounded-2xl border border-[#E2E8F2] bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                  Price Range (USD)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Input type="number" placeholder="Min" className="h-9 text-xs" />
                  <Input type="number" placeholder="Max" className="h-9 text-xs" />
                </div>
              </div>

              <div className="border-t border-[#E2E8F2] pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                  Sri Lankan Origin
                </p>
                <div className="mt-3 space-y-2">
                  {ORIGINS.map((origin) => (
                    <label key={origin} className="flex items-center gap-2.5 cursor-pointer">
                      <input type="checkbox" className="rounded border-[#CBD6E6]" />
                      <span className="text-sm text-[#3B4E6B]">{origin}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E2E8F2] pt-5 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded border-[#CBD6E6]" />
                  <span className="text-sm text-[#3B4E6B]">Lab Certified Only</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" className="rounded border-[#CBD6E6]" />
                  <span className="text-sm text-[#3B4E6B]">Unheated Natural Only</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" className="rounded border-[#CBD6E6]" />
                  <span className="text-sm text-[#3B4E6B]">Live Auction Lots</span>
                </label>
              </div>

              <Button className="w-full bg-[#0B43A8] text-white hover:bg-[#2878DB]">
                Apply Filters
              </Button>
            </div>
          </aside>

          {/* Gemstone Grid */}
          <div className="flex-1">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#64748B]">
                Showing <strong className="text-[#071B38]">{GEM_LISTINGS.length}</strong> curated
                gemstones
              </p>
              <span className="text-xs font-medium text-[#3B4E6B]">Sort: Featured Vault</span>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {GEM_LISTINGS.map((gem) => (
                <div
                  key={gem.id}
                  className="group overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040F21]">
                    <Image
                      src={gem.image}
                      alt={gem.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/85 via-transparent to-transparent" />

                    <button
                      type="button"
                      aria-label="Save to watchlist"
                      className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#040F21]/75 text-white/80 backdrop-blur hover:text-[#EA3943] transition-colors"
                    >
                      <Heart className="h-4 w-4" />
                    </button>

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="rounded-full border border-[#D4AF37]/40 bg-[#040F21]/80 px-2.5 py-1 text-[10px] font-semibold text-[#E8CC6E] backdrop-blur">
                        {gem.type}
                      </span>
                      {gem.bids > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EA3943] px-2.5 py-1 text-[10px] font-bold text-white">
                          <Gavel className="h-2.5 w-2.5" />
                          {gem.bids} bids
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                      <span className="cgx-numeric font-semibold">{gem.weight}</span>
                      <span className="inline-flex items-center gap-1 text-[#B8D5F5]">
                        <QrCode className="h-3 w-3 text-[#D4AF37]" />
                        {gem.passport}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#087A60]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {gem.grade}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                        <MapPin className="h-3 w-3 text-[#D4AF37]" />
                        {gem.origin}
                      </span>
                    </div>

                    <h2 className="font-serif-luxury mt-2 text-lg font-semibold text-[#071B38] group-hover:text-[#0B43A8] transition-colors">
                      {gem.name}
                    </h2>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F2] pt-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#64748B]">
                          {gem.bids > 0 ? "Current Bid" : "Asking Price"}
                        </p>
                        <p className="cgx-numeric text-lg font-bold text-[#071B38]">
                          ${gem.price.toLocaleString()}
                        </p>
                      </div>
                      <Link href="/buyer/dashboard">
                        <Button
                          size="sm"
                          className={
                            gem.bids > 0
                              ? "bg-[#D4AF37] font-bold text-[#071B38] hover:bg-[#E8CC6E]"
                              : "bg-[#0B43A8] text-white hover:bg-[#2878DB]"
                          }
                        >
                          {gem.bids > 0 ? "Place Bid" : "Trade / Buy"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
