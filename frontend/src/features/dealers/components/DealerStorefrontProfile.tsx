"use client";

import { useState, useMemo, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Star,
  MapPin,
  ShieldCheck,
  Radio,
  Clock,
  Globe,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Heart,
  QrCode,
  Gavel,
  RotateCcw,
  CheckCircle2,
  Eye,
  Gem,
  Award,
  Mail,
  Send,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import { useAuth } from "@/hooks/useAuth";
import { CURRENCY_CATALOG, type DisplayCurrency } from "@cgx/shared";
import type { VerifiedDealer } from "@/features/dealers/data/dealers";
import {
  GEM_LISTINGS,
  GEM_VARIETIES,
  GEM_ORIGINS,
} from "@/features/marketplace/data/gem-listings";

type ProfileTab = "vault" | "about" | "inquiry";

interface DealerFeedbackEntry {
  id: string;
  author: string;
  initials: string;
  location: string;
  rating: number;
  dateLabel: string;
  stoneTag: string;
  verifiedPurchase: boolean;
  comment: string;
}

const RATING_DISTRIBUTION = [
  { stars: 5, percent: 91 },
  { stars: 4, percent: 7 },
  { stars: 3, percent: 2 },
  { stars: 2, percent: 0 },
  { stars: 1, percent: 0 },
];

export function DealerStorefrontProfile({ dealer }: { dealer: VerifiedDealer }) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { currency, setCurrency, activeRate, lkrRate, meta, source, convertToUsd } = useCurrency();
  const [activeTab, setActiveTab] = useState<ProfileTab>("vault");
  const [savedGemIds, setSavedGemIds] = useState<string[]>([]);
  const dealerLoginHref = `/login?next=${encodeURIComponent(`/dealers/${dealer.slug}`)}`;
  const dealerRegisterHref = `/register?next=${encodeURIComponent(`/dealers/${dealer.slug}`)}`;

  const toggleSavedGem = (gemId: string) => {
    if (!isAuthenticated) {
      router.push(dealerLoginHref);
      return;
    }
    setSavedGemIds((prev) =>
      prev.includes(gemId) ? prev.filter((id) => id !== gemId) : [...prev, gemId]
    );
  };

  // Marketplace Sidebar Filter States (Scoped to this Dealer's Vault)
  const [search, setSearch] = useState("");
  const [varietySearch, setVarietySearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [auctionsOnly, setAuctionsOnly] = useState(false);
  const [unheatedOnly, setUnheatedOnly] = useState(false);

  // Direct Mail Form States
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySent, setInquirySent] = useState(false);

  // Interactive Comments & Feedback Rating States
  const [feedbackList, setFeedbackList] = useState<DealerFeedbackEntry[]>(() => [
    {
      id: "fb-1",
      author: "Elena Vance",
      initials: "EV",
      location: "Zurich, Switzerland",
      rating: 5,
      dateLabel: "3 days ago",
      stoneTag: dealer.specialties[0] ?? "Ceylon Sapphire",
      verifiedPurchase: true,
      comment: `Stone arrived insured via Malca-Amit with exact ${dealer.labs[0] ?? "GIA"} lab certificate match. Daylight color and brilliance were even better than the live desk video.`,
    },
    {
      id: "fb-2",
      author: "Kenji Takahashi",
      initials: "KT",
      location: "Tokyo, Japan",
      rating: 5,
      dateLabel: "1 week ago",
      stoneTag: dealer.specialties[1] ?? "Collector Lot",
      verifiedPurchase: true,
      comment: `Fast NGJA export clearance, honest unheated disclosure, and super clear macro inspection on live stream. Highly recommended Sri Lankan gem house.`,
    },
    {
      id: "fb-3",
      author: "Marcus Lindqvist",
      initials: "ML",
      location: "London, UK",
      rating: 4,
      dateLabel: "2 weeks ago",
      stoneTag: dealer.specialties[0] ?? "Natural Gemstone",
      verifiedPurchase: true,
      comment: `Very professional communication and smooth escrow settlement. Packaging and CGX Digital Passport verification worked seamlessly.`,
    },
  ]);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const totalReviewCount = dealer.reviewCount + Math.max(0, feedbackList.length - 3);

  const handleFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !newReviewComment.trim()) return;
    const authorName = `${user.firstName} ${user.lastName}`.trim();
    const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() || "CG";
    setFeedbackList((prev) => [
      {
        id: `fb-${Date.now()}`,
        author: authorName,
        initials,
        location: `${user.countryCode} · Verified Exchange Member`,
        rating: newReviewRating,
        dateLabel: "Just now",
        stoneTag: dealer.specialties[0] ?? "Verified Trade",
        verifiedPurchase: true,
        comment: newReviewComment.trim(),
      },
      ...prev,
    ]);
    setNewReviewComment("");
    setNewReviewRating(5);
    setReviewSubmitted(true);
  };

  const dealerGems = useMemo(
    () => GEM_LISTINGS.filter((gem) => gem.shop.slug === dealer.slug),
    [dealer.slug]
  );

  // Prioritize varieties this dealer actually carries at the top of the sidebar list
  const dealerVarietySet = useMemo(() => new Set(dealerGems.map((g) => g.type)), [dealerGems]);

  const visibleVarieties = useMemo(() => {
    const ordered = [
      ...GEM_VARIETIES.filter((v) => dealerVarietySet.has(v)),
      ...GEM_VARIETIES.filter((v) => !dealerVarietySet.has(v)),
    ];
    if (!varietySearch.trim()) return ordered;
    const q = varietySearch.toLowerCase();
    return ordered.filter((v) => v.toLowerCase().includes(q));
  }, [varietySearch, dealerVarietySet]);

  const filteredGems = useMemo(() => {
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

    return dealerGems.filter((gem) => {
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
          gem.grade.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    dealerGems,
    search,
    selectedTypes,
    selectedOrigins,
    minPrice,
    maxPrice,
    auctionsOnly,
    unheatedOnly,
    currency,
    convertToUsd,
  ]);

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

  const resetFilters = () => {
    setSearch("");
    setVarietySearch("");
    setSelectedTypes([]);
    setSelectedOrigins([]);
    setMinPrice("");
    setMaxPrice("");
    setAuctionsOnly(false);
    setUnheatedOnly(false);
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !inquiryMessage.trim()) return;
    setInquirySent(true);
    setInquiryMessage("");
  };

  const isLive = Boolean(dealer.liveStreamId);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ═══════════════════ 1. FB-STYLE FULL-WIDTH COVER PHOTO & PROFILE HEADER ═══════════════════ */}
      <div className="border-b border-[#E2E8F2] bg-white shadow-xs">
        {/* Full-Width Cover Photo Banner */}
        <div className="relative h-52 w-full overflow-hidden bg-[#040F21] sm:h-64 lg:h-72">
          <Image
            src={dealer.coverImage}
            alt={`${dealer.name} cover showcase`}
            fill
            priority
            className="object-cover object-center opacity-80"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040F21] via-[#040F21]/35 to-[#040F21]/50" />

          {/* Cover Overlay Top Bar */}
          <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-5 sm:px-6 lg:px-8">
            <Link
              href="/dealers"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#040F21]/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:border-[#D4AF37]/70 hover:bg-[#040F21]/90 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#E8CC6E]" />
              All Verified Dealers
            </Link>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#040F21]/80 px-3 py-1 text-xs font-bold text-[#F6E299] backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                {dealer.tier}
              </span>
              {isLive && (
                <Link
                  href={`/auctions/${dealer.liveStreamId}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EA3943] px-3.5 py-1 text-xs font-bold text-white shadow-lg hover:bg-[#DC2626] transition-colors"
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  LIVE NOW · <Eye className="h-3.5 w-3.5" /> {dealer.liveViewers}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Overlapping Profile Identity Section */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 pb-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Left: Overlapping Large Shop DP + Name + Rating + Meta */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {/* Large FB-style Overlapping DP */}
              <div className="relative -mt-12 sm:-mt-16 shrink-0 self-start">
                <div
                  className={`flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-gradient-to-br ${dealer.avatarBg} text-2xl sm:text-3xl font-bold text-[#F6E299] shadow-2xl ring-4 ring-white ${
                    isLive ? "outline outline-2 outline-[#EA3943] outline-offset-2" : ""
                  }`}
                >
                  {dealer.initials}
                </div>
                <BadgeCheck className="absolute -bottom-1 -right-1 h-7 w-7 fill-[#2878DB] text-white drop-shadow-md" />
              </div>

              <div className="min-w-0 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38] sm:text-3xl">
                    {dealer.name}
                  </h1>
                </div>

                <p className="mt-0.5 text-xs font-medium tracking-normal text-[#087A60] sm:text-sm">
                  {dealer.sinhalaName}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#475569]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#071B38]">
                    <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {dealer.city}
                  </span>
                  <span>Est. {dealer.establishedYear}</span>
                  <span className="cgx-numeric rounded-md border border-[#087A60]/25 bg-[#087A60]/8 px-2 py-0.5 text-[11px] font-bold text-[#087A60]">
                    {dealer.ngjaLicense}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#087A60] font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    Replies {dealer.responseTime}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Prominent Big Rating Card + Storefront Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Prominent Luxury Rating Badge */}
              <button
                type="button"
                onClick={() => setActiveTab("inquiry")}
                title="View collector feedback & ratings"
                className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#FFFDF5] to-[#FEF7DC] px-4 py-2.5 text-left shadow-sm transition-all hover:border-[#D4AF37] hover:shadow-md"
              >
                <div className="cgx-numeric text-3xl font-extrabold leading-none text-[#071B38]">
                  {dealer.rating.toFixed(1)}
                </div>
                <div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= Math.round(dealer.rating)
                            ? "fill-[#D4AF37] text-[#D4AF37]"
                            : "text-[#CBD5E1]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-[#64748B]">
                    <span className="text-[#071B38]">{totalReviewCount}</span> Verified Reviews
                  </p>
                </div>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {isLive && (
                  <Link href={`/auctions/${dealer.liveStreamId}`}>
                    <Button className="h-11 bg-[#EA3943] px-5 text-xs font-bold text-white shadow-md hover:bg-[#DC2626]">
                      <Radio className="h-4 w-4" />
                      Watch Live Showroom
                    </Button>
                  </Link>
                )}
                <Button
                  type="button"
                  onClick={() => setActiveTab("inquiry")}
                  className="h-11 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-5 text-xs font-bold text-[#071B38] shadow-sm hover:opacity-95"
                >
                  <Mail className="h-4 w-4" />
                  Direct Mail &amp; Reviews
                </Button>
              </div>
            </div>
          </div>

          {/* Dealer Bio / Description + Trust Telemetry Bar */}
          <div className="border-t border-[#EDF1F7] py-4 space-y-3.5">
            <p className="max-w-4xl text-sm leading-relaxed text-[#3B4E6B]">{dealer.bio}</p>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 font-semibold text-[#071B38]">
                <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
                <strong className="cgx-numeric">{dealer.completedTrades}+</strong> Verified Trades
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 font-semibold text-[#0B43A8]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16C784]" />
                Labs: {dealer.labs.join(" · ")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 text-[#475569]">
                <Globe className="h-3.5 w-3.5 text-[#0B43A8]" />
                Exports: {dealer.exportCorridors.join(", ")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 tracking-normal text-[#475569]">
                Languages: {dealer.languages.join(" · ")}
              </span>
            </div>
          </div>

          {/* Profile Navigation Tabs (FB Page Style) */}
          <div className="flex items-center gap-1 border-t border-[#EDF1F7] pt-1">
            <button
              type="button"
              onClick={() => setActiveTab("vault")}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-bold transition-colors ${
                activeTab === "vault"
                  ? "text-[#0B43A8]"
                  : "text-[#64748B] hover:text-[#071B38]"
              }`}
            >
              <Gem className="h-4 w-4" />
              Listed Gems ({dealerGems.length})
              {activeTab === "vault" && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#0B43A8]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("about")}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-bold transition-colors ${
                activeTab === "about"
                  ? "text-[#0B43A8]"
                  : "text-[#64748B] hover:text-[#071B38]"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Credentials &amp; Reviews
              {activeTab === "about" && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#0B43A8]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("inquiry")}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-bold transition-colors ${
                activeTab === "inquiry"
                  ? "text-[#0B43A8]"
                  : "text-[#64748B] hover:text-[#071B38]"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Reviews, Feedback &amp; Direct Mail ({totalReviewCount})
              {activeTab === "inquiry" && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#0B43A8]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════════ 2. MAIN PROFILE CONTENT AREA ═══════════════════ */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "vault" && (
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* LEFT SIDEBAR FILTERING (Exact Marketplace Experience Scoped to This Dealer!) */}
            <aside className="w-full shrink-0 lg:w-72">
              <div className="sticky top-24 space-y-6 rounded-2xl border border-[#E2E8F2] bg-white p-5 shadow-xs">
                {/* Search Inside This Dealer's Gems */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                      Filter {dealer.initials} Vault
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B43A8] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  </div>
                  <div className="relative mt-2.5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search stone or passport..."
                      className="h-9 bg-[#F8F9FC] pl-8 text-xs"
                    />
                  </div>
                </div>

                {/* Gemstone Varieties */}
                <div className="border-t border-[#E2E8F2] pt-5">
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
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                    <Input
                      value={varietySearch}
                      onChange={(e) => setVarietySearch(e.target.value)}
                      placeholder="Find variety..."
                      className="h-8 bg-[#F8F9FC] pl-8 text-xs"
                    />
                  </div>

                  <div className="mt-2.5 max-h-48 space-y-1 overflow-y-auto pr-1">
                    {visibleVarieties.map((type) => {
                      const checked = selectedTypes.includes(type);
                      const count = dealerGems.filter((g) => g.type === type).length;
                      return (
                        <label
                          key={type}
                          className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-xs text-[#3B4E6B] hover:bg-[#F1F5FA] hover:text-[#071B38]"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleType(type)}
                              className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0B43A8]"
                            />
                            <span
                              className={
                                checked || count > 0
                                  ? "truncate font-semibold text-[#071B38]"
                                  : "truncate"
                              }
                            >
                              {type}
                            </span>
                          </span>
                          {count > 0 && (
                            <span className="cgx-numeric rounded bg-[#0B43A8]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0B43A8]">
                              {count}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Price Range Filter in 16 Global Currencies */}
                <div className="border-t border-[#E2E8F2] pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                      Price Range ({currency})
                    </p>
                    <select
                      aria-label="Filter currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as DisplayCurrency)}
                      className="rounded border border-[#CBD5E1] bg-[#F8F9FC] px-1.5 py-0.5 text-[11px] font-bold text-[#071B38] focus:border-[#0B43A8] focus:outline-none"
                    >
                      {CURRENCY_CATALOG.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder={`Min ${meta.symbol}`}
                      className="h-9 bg-[#F8F9FC] text-xs cgx-numeric"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder={`Max ${meta.symbol}`}
                      className="h-9 bg-[#F8F9FC] text-xs cgx-numeric"
                    />
                  </div>
                  <p suppressHydrationWarning className="mt-2 text-[10px] text-[#64748B]">
                    {source === "live" ? "Live FX" : "Reference FX"}: 1 USD ={" "}
                    {currency === "USD"
                      ? `Rs. ${lkrRate.toFixed(2)} LKR`
                      : `${meta.symbol} ${activeRate.toFixed(2)} ${currency}`}
                  </p>
                </div>

                {/* Sri Lankan Origins */}
                <div className="border-t border-[#E2E8F2] pt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#071B38]">
                    Sri Lankan Origin
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {GEM_ORIGINS.map((origin) => {
                      const checked = selectedOrigins.includes(origin);
                      return (
                        <label
                          key={origin}
                          className="flex cursor-pointer items-center gap-2 text-xs text-[#3B4E6B] hover:text-[#071B38]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOrigin(origin)}
                            className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0B43A8]"
                          />
                          <span className={checked ? "font-semibold text-[#071B38]" : ""}>
                            {origin}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Quality Toggles */}
                <div className="border-t border-[#E2E8F2] pt-5 space-y-2.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#071B38]">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#0B43A8]" />
                    Verification &amp; Mode
                  </p>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3B4E6B]">
                    <input
                      type="checkbox"
                      checked={unheatedOnly}
                      onChange={(e) => setUnheatedOnly(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0B43A8]"
                    />
                    Unheated Natural Only
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3B4E6B]">
                    <input
                      type="checkbox"
                      checked={auctionsOnly}
                      onChange={(e) => setAuctionsOnly(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[#CBD5E1] accent-[#0B43A8]"
                    />
                    Active Auctions Only
                  </label>
                </div>
              </div>
            </aside>

            {/* RIGHT GRID: This Dealer's Marketplace Gemstones */}
            <div className="flex-1">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-[#64748B]">
                  Showing <strong className="text-[#071B38]">{filteredGems.length}</strong>{" "}
                  certified gemstones by{" "}
                  <strong className="text-[#071B38]">{dealer.name}</strong> in{" "}
                  <strong className="text-[#0B43A8]">{currency}</strong>
                </p>
                <Link
                  href="/marketplace"
                  className="text-xs font-semibold text-[#0B43A8] hover:underline"
                >
                  View Full Global Marketplace →
                </Link>
              </div>

              {filteredGems.length === 0 ? (
                <div className="rounded-2xl border border-[#E2E8F2] bg-white p-12 text-center">
                  <p className="font-serif-luxury text-xl font-semibold text-[#071B38]">
                    No gems in {dealer.name}&apos;s vault match these filters
                  </p>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    Try resetting your variety, origin, or {currency} price filters.
                  </p>
                  <Button onClick={resetFilters} className="mt-5 bg-[#0B43A8] text-white">
                    Reset Filters
                  </Button>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredGems.map((gem) => (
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

                        <h2 className="font-serif-luxury mt-2 text-lg font-semibold text-[#071B38] group-hover:text-[#0B43A8] transition-colors">
                          {gem.name}
                        </h2>

                        <div className="mt-4 flex items-end justify-between border-t border-[#EDF1F7] pt-4">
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
                          {!isAuthenticated ? (
                            <Link href={dealerLoginHref}>
                              <Button
                                size="sm"
                                className="bg-[#0B43A8] px-3.5 text-xs font-semibold text-white hover:bg-[#071B38]"
                              >
                                <Lock className="h-3 w-3" />
                                {gem.bids > 0 ? "Sign In to Bid" : "Sign In to Trade"}
                              </Button>
                            </Link>
                          ) : isLive && gem.bids > 0 ? (
                            <Link href={`/auctions/${dealer.liveStreamId}`}>
                              <Button
                                size="sm"
                                className="bg-[#D4AF37] px-3.5 text-xs font-bold text-[#071B38] hover:bg-[#E8CC6E]"
                              >
                                Bid Live
                              </Button>
                            </Link>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setInquiryMessage(
                                  `Hello ${dealer.name}, I would like to trade/inquire about ${gem.name} (${gem.passport}). Please share availability and escrow terms.`
                                );
                                setInquirySent(false);
                                setActiveTab("inquiry");
                              }}
                              className="bg-[#0B43A8] px-3.5 text-xs font-semibold text-white hover:bg-[#071B38]"
                            >
                              Trade / Inquire
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "about" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[#E2E8F2] bg-white p-6 shadow-xs">
                <h2 className="font-serif-luxury text-xl font-bold text-[#071B38]">
                  House Story &amp; Gemological Specialization
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">{dealer.bio}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {dealer.specialties.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#071B38]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F2] bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-luxury text-xl font-bold text-[#071B38]">
                    Verified Collector Reviews
                  </h2>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#071B38]">
                    <Star className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" />
                    {dealer.rating.toFixed(1)} / 5.0 ({dealer.reviewCount})
                  </span>
                </div>
                {isAuthenticated ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-[#EDF1F7] bg-[#F8F9FC] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#071B38]">Elena Vance · Zurich, Switzerland</strong>
                        <span className="font-bold text-[#087A60]">Verified Escrow Purchase</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                        &ldquo;Stone arrived insured via Malca-Amit with exact GRS certificate match
                        and daylight color even more vivid than shown in the live desk video.&rdquo;
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#EDF1F7] bg-[#F8F9FC] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#071B38]">Kenji Takahashi · Tokyo, Japan</strong>
                        <span className="font-bold text-[#087A60]">Verified Escrow Purchase</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                        &ldquo;Transparent communication, fast NGJA export clearance, and accurate
                        unheated disclosure. Will trade with {dealer.name} again.&rdquo;
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#D4AF37]/35 bg-[#FFFDF5] p-5 text-center space-y-3">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#071B38] text-[#E8CC6E]">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071B38]">
                        Sign In to View Verified Collector Reviews
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Collector trade feedback and detailed reviews are visible to signed-in CGX
                        members only.
                      </p>
                    </div>
                    <div className="flex justify-center gap-2">
                      <Link href={dealerLoginHref}>
                        <Button size="sm" className="bg-[#071B38] text-xs font-bold text-white hover:bg-[#0B43A8]">
                          Sign In to View Feedback
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#071B38] p-6 text-white shadow-md space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  Regulatory &amp; KYB Audit Record
                </p>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between border-b border-white/10 pb-2.5">
                    <span className="text-[#9BB2D1]">NGJA Export License</span>
                    <span className="cgx-numeric font-bold text-white">{dealer.ngjaLicense}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2.5">
                    <span className="text-[#9BB2D1]">Operating Since</span>
                    <span className="cgx-numeric font-bold text-white">
                      {dealer.establishedYear}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2.5">
                    <span className="text-[#9BB2D1]">Verified Completed Trades</span>
                    <span className="cgx-numeric font-bold text-[#16C784]">
                      {dealer.completedTrades}+
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2.5">
                    <span className="text-[#9BB2D1]">Partner Laboratories</span>
                    <span className="font-bold text-white">{dealer.labs.join(", ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9BB2D1]">Escrow Settlement</span>
                    <span className="font-bold text-[#16C784]">100% Protected</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "inquiry" && (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* LEFT 7 COLS: Large Rating Summary + Write Feedback + Buyer Comments Feed */}
            <div className="lg:col-span-7 space-y-6">
              {/* Prominent Rating Breakdown Card */}
              <div className="rounded-2xl border border-[#E2E8F2] bg-white p-6 shadow-xs">
                <div className="grid gap-6 sm:grid-cols-12 sm:items-center">
                  {/* Big Overall Rating Score */}
                  <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#FFFDF5] to-[#FEF7DC] p-5 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#926B07]">
                      Dealer Rating
                    </p>
                    <p className="cgx-numeric mt-1 text-5xl font-extrabold text-[#071B38]">
                      {dealer.rating.toFixed(1)}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${
                            star <= Math.round(dealer.rating)
                              ? "fill-[#D4AF37] text-[#D4AF37]"
                              : "text-[#CBD5E1]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#475569]">
                      Based on <strong className="text-[#071B38]">{totalReviewCount}</strong>{" "}
                      verified reviews
                    </p>
                  </div>

                  {/* 5-Star to 1-Star Distribution Bars */}
                  <div className="sm:col-span-7 space-y-2.5">
                    {RATING_DISTRIBUTION.map((row) => (
                      <div key={row.stars} className="flex items-center gap-3 text-xs">
                        <span className="inline-flex w-10 shrink-0 items-center justify-end gap-1 font-bold text-[#071B38]">
                          {row.stars}
                          <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EDF1F7]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E]"
                            style={{ width: `${row.percent}%` }}
                          />
                        </div>
                        <span className="cgx-numeric w-10 text-right font-semibold text-[#64748B]">
                          {row.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interactive Write Comment & Star Rating Box (Strictly Requires Sign In) */}
              {isAuthenticated && user ? (
                <form
                  onSubmit={handleFeedbackSubmit}
                  className="rounded-2xl border border-[#E2E8F2] bg-white p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif-luxury text-lg font-bold text-[#071B38]">
                        Leave a Rating &amp; Public Feedback
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Posting verified feedback as{" "}
                        <strong className="text-[#071B38]">
                          {user.firstName} {user.lastName}
                        </strong>
                      </p>
                    </div>

                    {/* Interactive 1-5 Star Selector */}
                    <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const lit = star <= (hoverRating || newReviewRating);
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setNewReviewRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                lit ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#CBD5E1]"
                              }`}
                            />
                          </button>
                        );
                      })}
                      <span className="ml-1.5 cgx-numeric text-xs font-bold text-[#071B38]">
                        {newReviewRating}.0
                      </span>
                    </div>
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder={`Write your comment or feedback about ${dealer.name}'s gemstone quality, certification, or delivery...`}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] p-3 text-sm text-[#071B38] placeholder:text-[#64748B] focus:border-[#0B43A8] focus:bg-white focus:outline-none"
                  />

                  {reviewSubmitted && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#16C784]/35 bg-[#16C784]/10 px-3.5 py-2 text-xs font-semibold text-[#087A60]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Thank you! Your rating and feedback are now live below.
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      className="bg-[#071B38] px-5 text-xs font-bold text-white hover:bg-[#0B43A8]"
                    >
                      <Send className="h-3.5 w-3.5 text-[#E8CC6E]" />
                      Post Feedback &amp; Rating
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#FFFDF5] to-white p-6 shadow-xs">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#071B38] text-[#E8CC6E]">
                        <Lock className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-serif-luxury text-lg font-bold text-[#071B38]">
                          Sign In Required to Rate &amp; Comment
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                          To prevent fake reviews and protect dealer trust, only signed-in CGX
                          members can submit star ratings and public feedback.
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link href={dealerLoginHref}>
                        <Button className="bg-[#071B38] text-xs font-bold text-white hover:bg-[#0B43A8]">
                          Sign In
                        </Button>
                      </Link>
                      <Link href={dealerRegisterHref}>
                        <Button
                          variant="outline"
                          className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                        >
                          Join
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Collector Comments & Feedback List (Members Only) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-luxury text-xl font-bold text-[#071B38]">
                    Collector Comments &amp; Feedback ({feedbackList.length})
                  </h3>
                  <span className="text-xs font-medium text-[#64748B]">
                    {isAuthenticated ? "Most recent first" : "Members only"}
                  </span>
                </div>

                {isAuthenticated ? (
                  feedbackList.map((fb) => (
                    <article
                      key={fb.id}
                      className="rounded-2xl border border-[#E2E8F2] bg-white p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B43A8] to-[#071B38] text-xs font-bold text-[#F6E299]">
                            {fb.initials}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-[#071B38]">{fb.author}</p>
                              {fb.verifiedPurchase && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#16C784]/12 px-2 py-0.5 text-[10px] font-bold text-[#087A60]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Verified Trade
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#64748B]">
                              {fb.location} · {fb.dateLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= fb.rating
                                    ? "fill-[#D4AF37] text-[#D4AF37]"
                                    : "text-[#CBD5E1]"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="rounded bg-[#F1F5FA] px-2 py-0.5 text-[10px] font-semibold text-[#334766]">
                            {fb.stoneTag}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#3B4E6B]">{fb.comment}</p>
                    </article>
                  ))
                ) : (
                  <div className="rounded-2xl border border-[#E2E8F2] bg-white p-8 text-center shadow-xs space-y-4">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071B38]/8 text-[#071B38]">
                      <Lock className="h-5 w-5 text-[#D4AF37]" />
                    </div>
                    <div className="mx-auto max-w-md">
                      <h4 className="font-serif-luxury text-lg font-bold text-[#071B38]">
                        Sign In to View {feedbackList.length} Verified Collector Comments
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        To protect collector privacy and verified trade records, full buyer feedback
                        and comments are unlocked once you sign in to CGX.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      <Link href={dealerLoginHref}>
                        <Button className="bg-[#071B38] px-5 text-xs font-bold text-white hover:bg-[#0B43A8]">
                          <Lock className="h-3.5 w-3.5" />
                          Sign In to Unlock Feedback
                        </Button>
                      </Link>
                      <Link href={dealerRegisterHref}>
                        <Button
                          variant="outline"
                          className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                        >
                          Create Free Account
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT 5 COLS (STICKY SIDE PANEL): Direct Mail / Trade Desk */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-white shadow-md">
                <div className="bg-[#071B38] p-5 text-white">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                    <Mail className="h-3.5 w-3.5" />
                    Direct Mail Desk
                  </div>
                  <h2 className="font-serif-luxury mt-1.5 text-xl font-bold text-white">
                    Message {dealer.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#B8D5F5]">
                    Request a private video viewing, lab report copy, or wholesale quote. Typical
                    reply: <strong className="text-[#16C784]">{dealer.responseTime}</strong>
                  </p>
                </div>

                {isAuthenticated && user ? (
                  <form onSubmit={handleInquirySubmit} className="p-5 space-y-4">
                    <div className="rounded-xl border border-[#E2E8F2] bg-[#F8F9FC] px-3.5 py-2.5 text-xs text-[#475569]">
                      Sending as{" "}
                      <strong className="text-[#071B38]">
                        {user.firstName} {user.lastName}
                      </strong>{" "}
                      ({user.email})
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#071B38]">
                        Direct Mail / Stone Request
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        placeholder="Describe the gemstone variety, carat range, budget, or request a private desk viewing..."
                        className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8F9FC] p-3 text-sm text-[#071B38] placeholder:text-[#64748B] focus:border-[#0B43A8] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {inquirySent && (
                      <div className="flex items-center gap-2 rounded-xl border border-[#16C784]/35 bg-[#16C784]/10 px-3.5 py-2.5 text-xs font-semibold text-[#087A60]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        Direct mail sent to {dealer.name}&apos;s verified desk!
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="h-11 w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-sm font-bold text-[#071B38] shadow-sm hover:opacity-95"
                    >
                      <Mail className="h-4 w-4" />
                      Send Direct Mail
                    </Button>
                  </form>
                ) : (
                  <div className="p-6 text-center space-y-4">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071B38]/8 text-[#071B38]">
                      <Lock className="h-5 w-5 text-[#D4AF37]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071B38]">
                        Sign In to Message {dealer.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        Verified accounts protect Sri Lankan dealers from spam and ensure tracked
                        trade communications.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link href={dealerLoginHref}>
                        <Button className="h-10 w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38]">
                          <Lock className="h-3.5 w-3.5" />
                          Sign In to Send Direct Mail
                        </Button>
                      </Link>
                      <Link href={dealerRegisterHref}>
                        <Button
                          variant="outline"
                          className="h-10 w-full border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                        >
                          Create Free Unified Account
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
