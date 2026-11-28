import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  Search, SlidersHorizontal, Gem, Shield, ArrowUpDown,
  Heart, Grid3X3, List
} from "lucide-react";

const GEM_LISTINGS = [
  { id: "1", name: "Royal Blue Sapphire", weight: "5.42 ct", price: 18500, origin: "Ratnapura", type: "Sapphire", grade: "AAA", certified: true, emoji: "💎", bids: 0 },
  { id: "2", name: "Star Ruby – Pigeon Blood", weight: "3.18 ct", price: 12800, origin: "Elahera", type: "Ruby", grade: "AA+", certified: true, emoji: "🔴", bids: 0 },
  { id: "3", name: "Alexandrite Colour Change", weight: "2.05 ct", price: 22000, origin: "Okkampitiya", type: "Alexandrite", grade: "AAA", certified: true, emoji: "🟣", bids: 0 },
  { id: "4", name: "Cat's Eye Chrysoberyl", weight: "4.87 ct", price: 9400, origin: "Balangoda", type: "Cat's Eye", grade: "AA", certified: true, emoji: "🟡", bids: 0 },
  { id: "5", name: "Padparadscha Sapphire", weight: "1.95 ct", price: 31000, origin: "Ratnapura", type: "Sapphire", grade: "AAA", certified: true, emoji: "🍑", bids: 7 },
  { id: "6", name: "Yellow Sapphire", weight: "6.10 ct", price: 7200, origin: "Ratnapura", type: "Sapphire", grade: "AA", certified: false, emoji: "💛", bids: 0 },
  { id: "7", name: "Red Spinel – Mahenge", weight: "3.42 ct", price: 8900, origin: "Embilipitiya", type: "Spinel", grade: "AA", certified: true, emoji: "🔮", bids: 0 },
  { id: "8", name: "Pink Tourmaline", weight: "2.80 ct", price: 4200, origin: "Matara", type: "Tourmaline", grade: "A", certified: false, emoji: "🌸", bids: 0 },
];

const GEM_TYPES = ["All", "Sapphire", "Ruby", "Alexandrite", "Cat's Eye", "Spinel", "Tourmaline", "Moonstone", "Zircon"];
const ORIGINS = ["All Origins", "Ratnapura", "Elahera", "Balangoda", "Matara", "Okkampitiya", "Embilipitiya"];
const GRADES = ["All Grades", "AAA", "AA+", "AA", "A"];

export default function MarketplacePage() {
  return (
    <div className="bg-[var(--bg-canvas)] min-h-screen">
      {/* Header bar */}
      <div className="border-b border-[var(--border-subtle)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-[var(--cgx-midnight)]">Ceylon Gem Marketplace</h1>
              <p className="text-sm text-[var(--text-muted)]">
                {GEM_LISTINGS.length.toLocaleString()} verified gems available
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <Input className="pl-9" placeholder="Search gems, dealers..." />
              </div>
              <Button variant="secondary" size="md" className="shrink-0 gap-2">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </Button>
              <div className="hidden sm:flex border border-[var(--border-strong)] rounded-md overflow-hidden">
                <button className="p-2 bg-[var(--cgx-sapphire)] text-white">
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button className="p-2 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]">
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Type filter pills */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {GEM_TYPES.map((type, i) => (
              <button
                key={type}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  i === 0
                    ? "bg-[var(--cgx-sapphire)] text-white"
                    : "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--cgx-sapphire)]/10 hover:text-[var(--cgx-sapphire)]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex gap-6">
          {/* Sidebar filters */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-20 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">Price Range</p>
                <div className="space-y-2">
                  <Input type="number" placeholder="Min USD" className="text-sm h-9" />
                  <Input type="number" placeholder="Max USD" className="text-sm h-9" />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">Origin</p>
                <div className="space-y-1.5">
                  {ORIGINS.map((o) => (
                    <label key={o} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-[var(--border-strong)]" />
                      <span className="text-sm text-[var(--text-secondary)]">{o}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">Grade</p>
                <div className="space-y-1.5">
                  {GRADES.map((g) => (
                    <label key={g} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-[var(--border-strong)]" />
                      <span className="text-sm text-[var(--text-secondary)]">{g}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-[var(--border-strong)]" />
                  <span className="text-sm text-[var(--text-secondary)]">Certified Only</span>
                </label>
                <label className="mt-1.5 flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-[var(--border-strong)]" />
                  <span className="text-sm text-[var(--text-secondary)]">Live Auction Only</span>
                </label>
              </div>
              <Button variant="primary" size="sm" className="w-full">Apply Filters</Button>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-[var(--text-muted)]">Showing {GEM_LISTINGS.length} gems</p>
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <ArrowUpDown className="h-4 w-4" />
                Sort: Featured
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {GEM_LISTINGS.map((gem) => (
                <Link key={gem.id} href={`/gemstones/${gem.id}`} className="group">
                  <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 hover:border-[var(--cgx-sapphire)]/30">
                    {/* Visual */}
                    <div className="relative h-48 bg-gradient-to-br from-[var(--cgx-midnight)] to-[var(--cgx-ocean)] flex items-center justify-center">
                      <span className="text-7xl drop-shadow-2xl">{gem.emoji}</span>
                      <button className="absolute top-3 right-3 h-7 w-7 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm text-white/70 hover:text-red-400 transition-colors">
                        <Heart className="h-3.5 w-3.5" />
                      </button>
                      <div className="absolute top-3 left-3">
                        <Badge variant="gold" className="text-[10px]">{gem.type}</Badge>
                      </div>
                      {gem.bids > 0 && (
                        <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[var(--color-danger)] px-2 py-0.5">
                          <span className="text-[9px] font-semibold text-white">🔥 {gem.bids} bids</span>
                        </div>
                      )}
                      <div className="absolute bottom-3 right-3 rounded bg-white/15 backdrop-blur-sm px-2 py-0.5">
                        <span className="text-xs font-bold text-white">{gem.grade}</span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--cgx-sapphire)] transition-colors">
                        {gem.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">📍 {gem.origin}</p>

                      <div className="mt-3 flex items-center gap-2">
                        {gem.certified && (
                          <div className="flex items-center gap-1 text-xs text-[var(--cgx-emerald)]">
                            <Shield className="h-3 w-3" />
                            Certified
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Gem className="h-3 w-3" />
                          {gem.weight}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                        <div>
                          <p className="text-[10px] text-[var(--text-muted)]">Price</p>
                          <p className="text-base font-bold text-[var(--cgx-sapphire)] cgx-numeric">
                            ${gem.price.toLocaleString()}
                          </p>
                        </div>
                        <Button size="sm" variant="primary" className="text-xs">
                          {gem.bids > 0 ? "Place Bid" : "Buy Now"}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Load more */}
            <div className="mt-10 text-center">
              <Button variant="outline" size="lg">Load More Gems</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
