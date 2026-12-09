"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import { useAuth } from "@/hooks/useAuth";
import { CURRENCY_CATALOG, type DisplayCurrency } from "@cgx/shared";
import { apiGetPublicSellerListings } from "@/features/seller/api/seller.api";
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Heart,
  MapPin,
  QrCode,
  Gavel,
  RotateCcw,
  Star,
  BadgeCheck,
  X,
  ArrowLeft,
} from "lucide-react";
import {
  GEM_LISTINGS,
  GEM_VARIETIES,
  GEM_ORIGINS as ORIGINS,
  type GemListing,
} from "@/features/marketplace/data/gem-listings";

export function MarketplaceCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const urlQuery = searchParams.get("q") ?? "";
  const urlShop = searchParams.get("shop") ?? "";
  const { currency, setCurrency, activeRate, lkrRate, meta, source, convertToUsd } = useCurrency();
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [prevUrlShop, setPrevUrlShop] = useState(urlShop);
  const [search, setSearch] = useState(urlQuery);
  const [selectedShop, setSelectedShop] = useState(urlShop);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearch(urlQuery);
  }
  if (urlShop !== prevUrlShop) {
    setPrevUrlShop(urlShop);
    setSelectedShop(urlShop);
  }
  const [varietySearch, setVarietySearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [auctionsOnly, setAuctionsOnly] = useState(false);
  const [unheatedOnly, setUnheatedOnly] = useState(false);
  const [savedGemIds, setSavedGemIds] = useState<string[]>([]);
  const [sellerLiveListings, setSellerLiveListings] = useState<GemListing[]>([]);

  useEffect(() => {
    let cancelled = false;
    apiGetPublicSellerListings()
      .then(({ listings }) => {
        if (cancelled) return;
        const mapped: GemListing[] = listings.map((item) => ({
          id: item.id,
          name: item.name,
          weight: item.weight,
          priceUsd: item.priceUsd,
          origin: item.origin,
          type: item.type,
          grade: item.grade,
          passport: item.passport,
          image: item.image,
          bids: item.bids,
          unheated: item.unheated,
          certified: true,
          shop: {
            slug: item.dealerSlug,
            name: item.dealerName,
            initials: item.dealerInitials,
            avatarBg: "from-[#087A60] to-[#071B38]",
            rating: 5.0,
            reviewCount: 12,
            verified: true,
          },
        }));
        setSellerLiveListings(mapped);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const combinedListings = useMemo(
    () => [...sellerLiveListings, ...GEM_LISTINGS],
    [sellerLiveListings]
  );

  const toggleSavedGem = (gemId: string) => {
    if (!isAuthenticated) {
      router.push("/login?next=/marketplace");
      return;
    }
    setSavedGemIds((prev) =>
      prev.includes(gemId) ? prev.filter((id) => id !== gemId) : [...prev, gemId]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const toggleOrigin = (origin: string) => {
    setSelectedOrigins((prev) =>
      prev.includes(origin) ? prev.filter((item) => item !== origin) : [...prev, origin]
    );
  };

  const clearShopFilter = () => {
    setSelectedShop("");
    if (urlShop) {
      router.replace("/marketplace");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedShop("");
    setVarietySearch("");
    setSelectedTypes([]);
    setSelectedOrigins([]);
    setMinPrice("");
    setMaxPrice("");
    setAuctionsOnly(false);
    setUnheatedOnly(false);
    if (urlQuery || urlShop) {
      router.replace("/marketplace");
    }
  };

  const activeShopInfo = useMemo(() => {
    if (!selectedShop) return null;
    return GEM_LISTINGS.find((g) => g.shop.slug === selectedShop)?.shop ?? null;
  }, [selectedShop]);

  const visibleVarieties = useMemo(() => {
    if (!varietySearch.trim()) return GEM_VARIETIES;
    const q = varietySearch.toLowerCase();
    return GEM_VARIETIES.filter((v) => v.toLowerCase().includes(q));
  }, [varietySearch]);

  const filteredListings = useMemo(() => {
    const parsedMin = minPrice.trim() ? Number(minPrice) : null;
    const parsedMax = maxPrice.trim() ? Number(maxPrice) : null;
    const minUsd =
      parsedMin !== null && Number.isFinite(parsedMin)
        ? convertToUsd(parsedMin, currency)
        : null;
    const maxUsd =
      parsedMax !== null && Number.isFinite(parsedMax)
        ? convertToUsd(parsedMax, currency)
        : null;

    return combinedListings.filter((gem) => {
      if (selectedShop && gem.shop.slug !== selectedShop) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(gem.type)) return false;
      if (selectedOrigins.length > 0 && !selectedOrigins.includes(gem.origin)) return false;
      if (auctionsOnly && gem.bids === 0) return false;
      if (unheatedOnly && !gem.unheated) return false;
      if (minUsd !== null && gem.priceUsd < minUsd) return false;
      if (maxUsd !== null && gem.priceUsd > maxUsd) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          gem.name.toLowerCase().includes(q) ||
          gem.origin.toLowerCase().includes(q) ||
          gem.passport.toLowerCase().includes(q) ||
          gem.type.toLowerCase().includes(q) ||
          gem.shop.name.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    combinedListings,
    search,
    selectedShop,
    selectedTypes,
    selectedOrigins,
    minPrice,
    maxPrice,
    auctionsOnly,
    unheatedOnly,
    currency,
    convertToUsd,
  ]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Clean Editorial Top Banner (no gem-type pill clutter) */}
      <div className="border-b border-[#D4AF37]/20 bg-[#071B38] text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CC6E]">
                {activeShopInfo
                  ? "Verified Dealer Storefront · Marketplace"
                  : "Verified Physical Vault"}
              </p>
              <h1 className="cgx-heading-lg mt-2 text-white">
                {activeShopInfo ? activeShopInfo.name : "Ceylon Gem Marketplace"}
              </h1>
              <p className="mt-1.5 text-sm text-[#B8D5F5]">
                {activeShopInfo
                  ? `Browsing certified Sri Lankan gemstones listed by ${activeShopInfo.name} in ${currency}.`
                  : "Explore certified Sri Lankan gemstones priced live in 16 global currencies."}
              </p>
            </div>

            <div className="flex w-full items-center gap-3 lg:w-auto">
              <div className="relative flex-1 lg:w-80">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA6C7]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11 border-white/15 bg-[#040F21] pl-10 text-white placeholder:text-[#8FA6C7]"
                  placeholder="Search sapphire, origin, passport ID..."
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-11 border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Left Filter Sidebar */}
          <aside className="w-full shrink-0 lg:w-72">
            <div className="sticky top-24 space-y-6 rounded-2xl border border-[#E2E8F2] bg-white p-5 shadow-xs">
              {/* Gemstone Varieties (37 Sri Lankan & Global Gem Types) */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                    Gemstone Varieties
                  </p>
                  {selectedTypes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedTypes([])}
                      className="text-[11px] font-semibold text-[#0B43A8] hover:underline"
                    >
                      Clear ({selectedTypes.length})
                    </button>
                  )}
                </div>

                <div className="relative mt-2.5">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                  <Input
                    value={varietySearch}
                    onChange={(e) => setVarietySearch(e.target.value)}
                    placeholder={`Filter ${GEM_VARIETIES.length} gem types...`}
                    className="h-8 pl-8 text-xs"
                  />
                </div>

                <div className="mt-2.5 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                  {visibleVarieties.map((variety) => {
                    const checked = selectedTypes.includes(variety);
                    return (
                      <label
                        key={variety}
                        className={`flex items-center gap-2.5 rounded-md px-2 py-1 text-sm cursor-pointer transition-colors ${
                          checked
                            ? "bg-[#0B43A8]/8 font-semibold text-[#0B43A8]"
                            : "text-[#3B4E6B] hover:bg-[#F8FAFD]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleType(variety)}
                          className="rounded border-[#CBD6E6]"
                        />
                        <span className="truncate text-[13px]">{variety}</span>
                      </label>
                    );
                  })}
                  {visibleVarieties.length === 0 && (
                    <p className="px-2 py-2 text-xs text-[#94A3B8]">No matching gem type</p>
                  )}
                </div>
              </div>

              {/* Multi-Currency Price Range Filter */}
              <div className="border-t border-[#E2E8F2] pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                    Price Range ({currency})
                  </p>
                  <select
                    aria-label="Filter price currency"
                    value={currency}
                    onChange={(e) => {
                      setCurrency(e.target.value as DisplayCurrency);
                      setMinPrice("");
                      setMaxPrice("");
                    }}
                    className="rounded-md border border-[#CBD6E6] bg-[#F8FAFD] px-2 py-0.5 cgx-numeric text-[11px] font-bold text-[#071B38] focus:outline-none focus:ring-1 focus:ring-[#0B43A8]"
                  >
                    {CURRENCY_CATALOG.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Today's Exchange Rate Banner */}
                <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#E2E8F2] bg-[#F8FAFD] px-2.5 py-1.5 text-[11px]">
                  <span
                    suppressHydrationWarning
                    className="flex items-center gap-1.5 font-medium text-[#3B4E6B]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16C784]" />
                    {source === "live" ? "Today's Rate" : "Ref Rate"}
                  </span>
                  <span suppressHydrationWarning className="cgx-numeric font-bold text-[#071B38]">
                    {currency === "USD"
                      ? `1 USD = Rs. ${lkrRate.toFixed(2)}`
                      : `1 USD = ${meta.symbol} ${activeRate.toFixed(2)}`}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={`Min ${meta.symbol}`}
                    className="h-9 text-xs"
                  />
                  <Input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={`Max ${meta.symbol}`}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              {/* Sri Lankan Origin */}
              <div className="border-t border-[#E2E8F2] pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                  Sri Lankan Origin
                </p>
                <div className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {ORIGINS.map((origin) => (
                    <label
                      key={origin}
                      className="flex items-center gap-2.5 rounded-md px-2 py-1 text-[13px] text-[#3B4E6B] hover:bg-[#F8FAFD] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedOrigins.includes(origin)}
                        onChange={() => toggleOrigin(origin)}
                        className="rounded border-[#CBD6E6]"
                      />
                      <span>{origin}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Attributes */}
              <div className="border-t border-[#E2E8F2] pt-5 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unheatedOnly}
                    onChange={(e) => setUnheatedOnly(e.target.checked)}
                    className="rounded border-[#CBD6E6]"
                  />
                  <span className="text-sm text-[#3B4E6B]">Unheated Natural Only</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={auctionsOnly}
                    onChange={(e) => setAuctionsOnly(e.target.checked)}
                    className="rounded border-[#CBD6E6]"
                  />
                  <span className="text-sm text-[#3B4E6B]">Live Auction Lots</span>
                </label>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="w-full text-xs"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Clear All Filters
              </Button>
            </div>
          </aside>

          {/* Gemstone Grid */}
          <div className="flex-1">
            {/* Active Dealer Storefront Filter Banner (shown when navigating from /dealers or clicking a shop) */}
            {activeShopInfo && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/40 bg-[#071B38] p-4 text-white shadow-md">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${activeShopInfo.avatarBg} text-sm font-bold text-[#F6E299] ring-2 ring-[#D4AF37]`}
                    >
                      {activeShopInfo.initials}
                    </div>
                    {activeShopInfo.verified && (
                      <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 fill-[#2878DB] text-white" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8CC6E]">
                      Verified Dealer Vault
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif-luxury truncate text-lg font-bold text-white">
                        {activeShopInfo.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-[#F6E299]">
                        <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                        {activeShopInfo.rating.toFixed(1)} ({activeShopInfo.reviewCount})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/dealers"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#CBD9EE] hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    All Dealers
                  </Link>
                  <button
                    type="button"
                    onClick={clearShopFilter}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-bold text-[#071B38] hover:opacity-95 transition-opacity"
                  >
                    <X className="h-3.5 w-3.5" />
                    Show All Gems
                  </button>
                </div>
              </div>
            )}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[#64748B]">
                Showing <strong className="text-[#071B38]">{filteredListings.length}</strong>{" "}
                curated gemstones in <strong className="text-[#0B43A8]">{currency}</strong>
              </p>
              <span suppressHydrationWarning className="text-xs font-medium text-[#3B4E6B]">
                {currency === "USD"
                  ? `Live FX: 1 USD = Rs. ${lkrRate.toFixed(2)} LKR`
                  : `Live FX: 1 USD = ${meta.symbol} ${activeRate.toFixed(2)} ${currency}`}
              </span>
            </div>

            {filteredListings.length === 0 ? (
              <div className="rounded-2xl border border-[#E2E8F2] bg-white p-12 text-center">
                <p className="font-serif-luxury text-xl font-semibold text-[#071B38]">
                  No gemstones match your current filters
                </p>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Try adjusting your gemstone variety or {currency} price range.
                </p>
                <Button onClick={resetFilters} className="mt-5 bg-[#0B43A8] text-white">
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredListings.map((gem) => (
                  <div
                    key={gem.id}
                    className="group overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040F21]">
                      <Link href={`/marketplace/${gem.id}`} className="block">
                        <Image
                          src={gem.image}
                          alt={gem.name}
                          fill
                          unoptimized={gem.image.startsWith("data:")}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/85 via-transparent to-transparent" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleSavedGem(gem.id)}
                        aria-label={
                          savedGemIds.includes(gem.id)
                            ? "Remove from watchlist"
                            : "Save to watchlist"
                        }
                        className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#040F21]/75 backdrop-blur transition-colors ${
                          savedGemIds.includes(gem.id)
                            ? "text-[#EA3943]"
                            : "text-white/80 hover:text-[#EA3943]"
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${savedGemIds.includes(gem.id) ? "fill-[#EA3943]" : ""}`}
                        />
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

                      <Link href={`/marketplace/${gem.id}`} className="block">
                        <h2 className="font-serif-luxury mt-2 text-lg font-semibold text-[#071B38] group-hover:text-[#0B43A8] transition-colors">
                          {gem.name}
                        </h2>
                      </Link>

                      {/* Seller Shop DP, Name & Rating */}
                      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#EEF2F8] bg-[#F8FAFD] px-2.5 py-2">
                        <Link
                          href={`/dealers/${gem.shop.slug}`}
                          className="flex items-center gap-2.5 min-w-0 group/shop"
                        >
                          <div className="relative shrink-0">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${gem.shop.avatarBg} text-[11px] font-bold tracking-wider text-[#F6E299] ring-2 ring-[#D4AF37]/40 shadow-xs`}
                            >
                              {gem.shop.initials}
                            </div>
                            {gem.shop.verified && (
                              <span
                                title="Verified Dealer"
                                className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white"
                              >
                                <BadgeCheck className="h-3.5 w-3.5 fill-[#0B43A8] text-white" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#071B38] group-hover/shop:text-[#0B43A8] transition-colors">
                              {gem.shop.name}
                            </p>
                            <p className="text-[10px] text-[#64748B]">Verified Dealer</p>
                          </div>
                        </Link>

                        <div className="flex shrink-0 items-center gap-1 rounded-full border border-[#D4AF37]/30 bg-white px-2 py-0.5 shadow-2xs">
                          <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                          <span className="cgx-numeric text-[11px] font-bold text-[#071B38]">
                            {gem.shop.rating.toFixed(1)}
                          </span>
                          <span className="cgx-numeric text-[10px] text-[#64748B]">
                            ({gem.shop.reviewCount})
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-end justify-between border-t border-[#E2E8F2] pt-3.5">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#64748B]">
                            {gem.bids > 0 ? "Current Bid" : "Asking Price"}
                          </p>
                          <PriceDisplay
                            amountUsd={gem.priceUsd}
                            showSecondary
                            className="text-base text-[#071B38]"
                            secondaryClassName="text-[#64748B]"
                          />
                        </div>
                        <Link href={`/marketplace/${gem.id}`}>
                          <Button
                            size="sm"
                            className={
                              gem.bids > 0
                                ? "bg-[#D4AF37] font-bold text-[#071B38] hover:bg-[#E8CC6E]"
                                : "bg-[#0B43A8] text-white hover:bg-[#2878DB]"
                            }
                          >
                            {gem.bids > 0 ? "Inspect & Bid" : "Inspect & Trade"}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
