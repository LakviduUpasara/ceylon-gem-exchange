"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  BadgeCheck,
  Star,
  MapPin,
  ShieldCheck,
  Radio,
  ArrowRight,
  Eye,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { VERIFIED_DEALERS } from "@/features/dealers/data/dealers";
import { GEM_LISTINGS } from "@/features/marketplace/data/gem-listings";

const REGIONS = ["All Hubs", "Ratnapura", "Colombo", "Beruwala", "Elahera", "Balangoda"] as const;
type RegionFilter = (typeof REGIONS)[number];
type SortOption = "live" | "rating" | "trades" | "heritage";

export function DealersDirectory() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<RegionFilter>("All Hubs");
  const [liveOnly, setLiveOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("live");

  const liveCount = useMemo(
    () => VERIFIED_DEALERS.filter((d) => Boolean(d.liveStreamId)).length,
    []
  );

  const filteredDealers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = VERIFIED_DEALERS.filter((dealer) => {
      if (region !== "All Hubs" && dealer.region !== region) return false;
      if (liveOnly && !dealer.liveStreamId) return false;
      if (q) {
        const searchable = [
          dealer.name,
          dealer.city,
          dealer.region,
          dealer.ngjaLicense,
          dealer.tier,
          ...dealer.specialties,
          ...dealer.labs,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "live") {
        const aLive = a.liveStreamId ? 1 : 0;
        const bLive = b.liveStreamId ? 1 : 0;
        if (bLive !== aLive) return bLive - aLive;
        return b.rating - a.rating;
      }
      if (sortBy === "rating") return b.rating - a.rating || b.reviewCount - a.reviewCount;
      if (sortBy === "trades") return b.completedTrades - a.completedTrades;
      return a.establishedYear - b.establishedYear;
    });
  }, [search, region, liveOnly, sortBy]);

  const handleReset = () => {
    setSearch("");
    setRegion("All Hubs");
    setLiveOnly(false);
    setSortBy("live");
  };

  return (
    <div className="space-y-6">
      {/* ═══════════════════ FILTER & SEARCH CONTROL BAR ═══════════════════ */}
      <div className="rounded-2xl border border-[#E2E8F2] bg-white p-4 shadow-sm space-y-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dealer house, NGJA license, city, or specialty..."
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] pl-10 pr-4 text-sm text-[#071B38] placeholder:text-[#64748B] focus:border-[#0B43A8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B43A8]/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLiveOnly((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all ${
                liveOnly
                  ? "border-[#EA3943] bg-[#EA3943] text-white shadow-sm"
                  : "border-[#E2E8F2] bg-[#F8F9FC] text-[#071B38] hover:border-[#EA3943]/50"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveOnly ? "bg-white animate-pulse" : "bg-[#EA3943] animate-pulse"
                }`}
              />
              Live ({liveCount})
            </button>

            <select
              aria-label="Sort dealers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#071B38] focus:border-[#0B43A8] focus:outline-none"
            >
              <option value="live">Sort: Live First</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="trades">Sort: Most Trades</option>
              <option value="heritage">Sort: Oldest Est.</option>
            </select>

            {(search || region !== "All Hubs" || liveOnly) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F2] px-3 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#071B38]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Regional Hub Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF1F7] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {REGIONS.map((hub) => {
              const active = region === hub;
              return (
                <button
                  key={hub}
                  type="button"
                  onClick={() => setRegion(hub)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#071B38] text-[#E8CC6E] shadow-sm"
                      : "bg-[#F1F5FA] text-[#475569] hover:bg-[#E2E8F2] hover:text-[#071B38]"
                  }`}
                >
                  {hub}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-medium text-[#64748B]">
            Click any dealer to open their full storefront &amp; vault
          </p>
        </div>
      </div>

      {/* ═══════════════════ COMPACT 3-COLUMN DEALER CARDS GRID ═══════════════════ */}
      {filteredDealers.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F2] bg-white py-14 text-center shadow-sm">
          <p className="font-serif-luxury text-lg font-semibold text-[#071B38]">
            No verified dealers match your current filter
          </p>
          <Button
            onClick={handleReset}
            className="mt-4 bg-[#071B38] text-xs text-white hover:bg-[#0B43A8]"
          >
            Show All Verified Dealers
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDealers.map((dealer) => {
            const isLive = Boolean(dealer.liveStreamId);
            const profileHref = `/dealers/${dealer.slug}`;
            const listedCount = GEM_LISTINGS.filter((g) => g.shop.slug === dealer.slug).length;

            return (
              <article
                key={dealer.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4AF37]/75 hover:shadow-lg"
              >
                {/* Clickable Compact Card -> Opens Full-Screen FB-Style Storefront Profile */}
                <Link href={profileHref} className="block flex-1">
                  {/* Slim Cover Banner */}
                  <div className="relative h-24 w-full overflow-hidden bg-[#040F21]">
                    <Image
                      src={dealer.coverImage}
                      alt={`${dealer.name} cover`}
                      fill
                      className="object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040F21] via-[#040F21]/55 to-transparent" />

                    <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/45 bg-[#040F21]/80 px-2.5 py-0.5 text-[10px] font-bold text-[#F6E299] backdrop-blur-sm">
                        <ShieldCheck className="h-3 w-3 text-[#D4AF37]" />
                        {dealer.tier}
                      </span>

                      {isLive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EA3943] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                          LIVE · <Eye className="h-2.5 w-2.5" /> {dealer.liveViewers}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#040F21]/75 px-2.5 py-0.5 cgx-numeric text-[10px] font-semibold text-[#CBD9EE]">
                          Est. {dealer.establishedYear}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative shrink-0">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${dealer.avatarBg} text-xs font-bold text-[#F6E299] shadow-md ring-2 ${
                              isLive ? "ring-[#EA3943]" : "ring-[#D4AF37]/80"
                            }`}
                          >
                            {dealer.initials}
                          </div>
                          <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 fill-[#2878DB] text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-serif-luxury truncate text-base font-bold text-white group-hover:text-[#F6E299] transition-colors">
                            {dealer.name}
                          </h3>
                          <p className="truncate text-[10px] font-medium tracking-normal text-[#E8CC6E]">
                            {dealer.sinhalaName}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1 rounded-lg bg-[#040F21]/80 px-2 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                        <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                        <span className="cgx-numeric">{dealer.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Compact Details */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 truncate font-medium text-[#475569]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#D4AF37]" />
                        {dealer.city}
                      </span>
                      <span className="cgx-numeric shrink-0 rounded bg-[#087A60]/10 px-2 py-0.5 text-[10px] font-bold text-[#087A60]">
                        {dealer.ngjaLicense}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {dealer.specialties.slice(0, 3).map((spec) => (
                        <span
                          key={spec}
                          className="rounded-md border border-[#E2E8F2] bg-[#F8F9FC] px-2 py-0.5 text-[10px] font-semibold text-[#334766]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                      <span>
                        <strong className="cgx-numeric text-[#071B38]">{listedCount}</strong>{" "}
                        listed ·{" "}
                        <strong className="cgx-numeric text-[#071B38]">
                          {dealer.completedTrades}+
                        </strong>{" "}
                        trades
                      </span>
                      <span className="font-semibold text-[#0B43A8]">
                        {dealer.labs.slice(0, 3).join(" · ")}
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Compact Footer Action Row */}
                <div className="flex items-center justify-between gap-2 border-t border-[#EDF1F7] bg-[#F8FAFD] px-4 py-2.5">
                  <Link
                    href={profileHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0B43A8] hover:text-[#071B38] transition-colors"
                  >
                    Open Dealer Storefront
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  {isLive && (
                    <Link
                      href={`/auctions/${dealer.liveStreamId}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EA3943] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#DC2626] transition-colors"
                    >
                      <Radio className="h-3 w-3" />
                      Watch Live
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
