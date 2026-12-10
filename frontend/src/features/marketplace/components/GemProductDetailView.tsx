"use client";

import { useState, useEffect, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  ZoomIn,
  X,
  Heart,
  Share2,
  ShieldCheck,
  Truck,
  RotateCcw,
  BadgeCheck,
  Star,
  MapPin,
  QrCode,
  Gavel,
  ArrowLeftRight,
  ShoppingBag,
  CheckCircle2,
  Lock,
  Send,
  MessageCircleQuestion,
  Radio,
  Sparkles,
  Sun,
  Flame,
  Search,
  Award,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import { useAuth } from "@/hooks/useAuth";
import {
  apiRecordBid,
  apiRecordBuyNow,
  apiRecordTradeOffer,
} from "@/features/trading/api/trades.api";
import type { GemListing } from "@/features/marketplace/data/gem-listings";
import type {
  GemProductDetail,
  GemReviewEntry,
  GemQuestionEntry,
} from "@/features/marketplace/data/gem-details";

const RATING_BARS = [
  { stars: 5, percent: 92 },
  { stars: 4, percent: 6 },
  { stars: 3, percent: 2 },
  { stars: 2, percent: 0 },
  { stars: 1, percent: 0 },
];

type VideoLighting = "daylight" | "warm" | "loupe";
type ActionPanelMode = "buy" | "offer" | "bid";

export function GemProductDetailView({
  gem,
  relatedGems,
}: {
  gem: GemProductDetail;
  relatedGems: GemListing[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, user, accessToken } = useAuth();
  const { currency, meta, formatPrice, convertFromUsd, convertToUsd } = useCurrency();

  const loginRedirectHref = `/login?next=${encodeURIComponent(`/marketplace/${gem.id}`)}`;
  const registerRedirectHref = `/register?next=${encodeURIComponent(`/marketplace/${gem.id}`)}`;

  // Gallery & Video Player state
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(18);
  const [videoLighting, setVideoLighting] = useState<VideoLighting>("daylight");

  // Save & Share state
  const [saved, setSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Interactive Trade / Buy / Bid state
  const [actionMode, setActionMode] = useState<ActionPanelMode>(gem.bids > 0 ? "bid" : "buy");
  const [currentBidUsd, setCurrentBidUsd] = useState(gem.priceUsd);
  const [bidCount, setBidCount] = useState(gem.bids);
  const [bidInput, setBidInput] = useState(() =>
    String(Math.round(convertFromUsd(gem.priceUsd + 500, currency)))
  );
  const [offerInput, setOfferInput] = useState(() =>
    String(Math.round(convertFromUsd(Math.round(gem.priceUsd * 0.92), currency)))
  );
  const [offerNote, setOfferNote] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Reviews & Comments state
  const [reviews, setReviews] = useState<GemReviewEntry[]>(gem.reviews);
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [newReviewText, setNewReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Daraz-Style Product Q&A state
  const [questions, setQuestions] = useState<GemQuestionEntry[]>(gem.questions);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [questionSubmitted, setQuestionSubmitted] = useState(false);

  const activeMedia = gem.media[selectedMediaIdx] ?? gem.media[0];
  const caratNum = Number.parseFloat(gem.weight) || 1;
  const pricePerCaratUsd = Math.round(currentBidUsd / caratNum);

  // Animate 360° video reel timeline while active & playing
  useEffect(() => {
    if (activeMedia?.kind !== "video" || !videoPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 500);
    return () => window.clearInterval(timer);
  }, [activeMedia?.kind, videoPlaying]);

  const handleToggleWatchlist = () => {
    if (!isAuthenticated) {
      router.push(loginRedirectHref);
      return;
    }
    setSaved((prev) => !prev);
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const gemSnapshot = {
    gemId: gem.id,
    gemName: gem.name,
    gemWeight: gem.weight,
    gemImage: gem.image,
    passportId: gem.passport,
    dealerSlug: gem.shop.slug,
    dealerName: gem.shop.name,
    askPriceUsd: gem.priceUsd,
    streamId: gem.liveStreamId,
  };

  const handleReserveBuyNow = async () => {
    if (!isAuthenticated || !user || !accessToken) {
      router.push(loginRedirectHref);
      return;
    }
    setActionError(null);
    setActionSuccess(null);
    setActionBusy(true);
    try {
      await apiRecordBuyNow({ ...gemSnapshot, amountUsd: gem.priceUsd }, accessToken);
      void queryClient.invalidateQueries({ queryKey: ["cgx-my-trades"] });
      void queryClient.invalidateQueries({ queryKey: ["cgx-seller-studio"] });
      const shippingNote = user.addressLine
        ? `Insured dispatch queued for ${user.addressLine}, ${user.city ?? user.countryCode}.`
        : "You can add your shipping address anytime in Settings.";
      setActionSuccess(
        `Buy Now Trade Accepted at ${formatPrice(gem.priceUsd)}! Saved to your Accepted Trades. ${shippingNote}`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not reserve Buy Now trade.");
    } finally {
      setActionBusy(false);
    }
  };

  const handlePlaceBid = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !accessToken) {
      router.push(loginRedirectHref);
      return;
    }
    setActionError(null);
    setActionSuccess(null);
    const parsed = Number(bidInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setActionError("Please enter a valid bid amount.");
      return;
    }
    const asUsd = Math.round(convertToUsd(parsed, currency) * 10000) / 10000;
    const minNext = currentBidUsd + 100;
    if (asUsd < minNext) {
      setActionError(`Minimum next bid is ${formatPrice(minNext)}.`);
      return;
    }
    setActionBusy(true);
    try {
      await apiRecordBid({ ...gemSnapshot, amountUsd: asUsd }, accessToken);
      void queryClient.invalidateQueries({ queryKey: ["cgx-my-trades"] });
      void queryClient.invalidateQueries({ queryKey: ["cgx-seller-studio"] });
      setCurrentBidUsd(asUsd);
      setBidCount((c) => c + 1);
      setBidInput(String(Math.round(convertFromUsd(asUsd + 500, currency))));
      setActionSuccess(
        `Leading bid recorded at ${formatPrice(asUsd)} by ${user.firstName} ${user.lastName}! Track your bid price anytime in My Trades.`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not place bid right now.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleSendOffer = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !accessToken) {
      router.push(loginRedirectHref);
      return;
    }
    setActionError(null);
    setActionSuccess(null);
    const parsed = Number(offerInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setActionError("Please enter a valid trade offer price.");
      return;
    }
    const asUsd = Math.round(convertToUsd(parsed, currency) * 10000) / 10000;
    setActionBusy(true);
    try {
      const savedOffer = await apiRecordTradeOffer(
        {
          ...gemSnapshot,
          amountUsd: asUsd,
          note: offerNote.trim() || undefined,
        },
        accessToken
      );
      void queryClient.invalidateQueries({ queryKey: ["cgx-my-trades"] });
      void queryClient.invalidateQueries({ queryKey: ["cgx-seller-studio"] });
      setActionSuccess(
        savedOffer.status === "accepted"
          ? `Your offer of ${formatPrice(asUsd)} matched the asking price and was ACCEPTED! View it in My Trades.`
          : `Direct trade offer of ${formatPrice(asUsd)} sent to ${gem.shop.name}! Track dealer approval in My Trades.`
      );
      setOfferNote("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not send trade offer.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !newReviewText.trim()) return;
    const author = `${user.firstName} ${user.lastName}`.trim();
    const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() || "CG";
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author,
        initials,
        location: `${user.city ? `${user.city}, ` : ""}${user.countryCode}`,
        rating: newRating,
        dateLabel: "Just now",
        verifiedPurchase: true,
        comment: newReviewText.trim(),
      },
      ...prev,
    ]);
    setNewReviewText("");
    setNewRating(5);
    setReviewSubmitted(true);
  };

  const handleSubmitQuestion = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !newQuestionText.trim()) return;
    setQuestions((prev) => [
      {
        id: `qa-${Date.now()}`,
        asker: `${user.firstName} ${user.lastName}`.trim(),
        askedAt: "Just now",
        question: newQuestionText.trim(),
      },
      ...prev,
    ]);
    setNewQuestionText("");
    setQuestionSubmitted(true);
  };

  const videoFilterClass =
    videoLighting === "warm"
      ? "sepia-[0.18] saturate-125 brightness-105"
      : videoLighting === "loupe"
        ? "scale-125 contrast-110"
        : "contrast-105 brightness-105";

  return (
    <div className="min-h-screen bg-[#F4F6FA] pb-20 text-[#071B38]">
      {/* Breadcrumb Strip (Daraz / Luxury E-Commerce Standard) */}
      <div className="border-b border-[#E2E8F2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 text-xs text-[#64748B] sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-[#0B43A8]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
          <Link href="/marketplace" className="hover:text-[#0B43A8]">
            Marketplace
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
          <Link
            href={`/marketplace?q=${encodeURIComponent(gem.type)}`}
            className="hover:text-[#0B43A8]"
          >
            {gem.type}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
          <span className="truncate font-semibold text-[#071B38]">{gem.name}</span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {/* ═══════════════════ TOP DARAZ-STYLE HERO PRODUCT CARD ═══════════════════ */}
        <section className="overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT 6 COLS: Multi-Photo Gallery + 360° HD Video Player */}
            <div className="border-b border-[#E2E8F2] p-5 sm:p-6 lg:col-span-6 lg:border-r lg:border-b-0">
              {/* Main Viewer Frame */}
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2E8F2] bg-[#040F21]">
                {activeMedia.kind === "video" ? (
                  <>
                    <Image
                      src={activeMedia.src}
                      alt={activeMedia.caption}
                      fill
                      priority
                      unoptimized={activeMedia.src.startsWith("data:")}
                      className={`object-cover transition-all duration-700 ${videoFilterClass} ${
                        videoPlaying ? "scale-[1.06]" : "scale-100"
                      }`}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/90 via-transparent to-[#040F21]/45" />

                    {/* Top Video HUD: Lighting Mode Switcher */}
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA3943] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">
                        <Play className="h-3 w-3 fill-white" />
                        360° HD Inspection Video · {activeMedia.duration}
                      </span>

                      <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 p-1 text-[10px] font-semibold text-white backdrop-blur-md">
                        <button
                          type="button"
                          onClick={() => setVideoLighting("daylight")}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors ${
                            videoLighting === "daylight"
                              ? "bg-[#D4AF37] text-[#071B38]"
                              : "text-white/80 hover:text-white"
                          }`}
                        >
                          <Sun className="h-3 w-3" />
                          5500K
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoLighting("warm")}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors ${
                            videoLighting === "warm"
                              ? "bg-[#D4AF37] text-[#071B38]"
                              : "text-white/80 hover:text-white"
                          }`}
                        >
                          <Flame className="h-3 w-3" />
                          3000K
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoLighting("loupe")}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors ${
                            videoLighting === "loupe"
                              ? "bg-[#D4AF37] text-[#071B38]"
                              : "text-white/80 hover:text-white"
                          }`}
                        >
                          <Search className="h-3 w-3" />
                          10× Loupe
                        </button>
                      </div>
                    </div>

                    {/* Center Play/Pause Overlay */}
                    <button
                      type="button"
                      onClick={() => setVideoPlaying((p) => !p)}
                      aria-label={videoPlaying ? "Pause gemstone video" : "Play gemstone video"}
                      className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#040F21]/75 text-[#E8CC6E] backdrop-blur-md transition-transform hover:scale-110"
                    >
                      {videoPlaying ? (
                        <Pause className="h-6 w-6 fill-[#E8CC6E]" />
                      ) : (
                        <Play className="ml-0.5 h-6 w-6 fill-[#E8CC6E]" />
                      )}
                    </button>

                    {/* Bottom Video Timeline Scrubber */}
                    <div className="absolute bottom-3 left-3 right-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-white/90">
                        <span className="truncate font-medium">{activeMedia.caption}</span>
                        <span className="cgx-numeric shrink-0 font-bold text-[#E8CC6E]">
                          0:{String(Math.round((videoProgress / 100) * 28)).padStart(2, "0")} / 0:28
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2878DB] to-[#E8CC6E] transition-all duration-300"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <Image
                      src={activeMedia.src}
                      alt={activeMedia.caption}
                      fill
                      priority
                      unoptimized={activeMedia.src.startsWith("data:")}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/70 via-transparent to-transparent" />

                    {/* Top Left Angle Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="rounded-full border border-[#D4AF37]/45 bg-[#040F21]/80 px-2.5 py-1 text-[10px] font-bold text-[#E8CC6E] backdrop-blur">
                        {activeMedia.lightingTag}
                      </span>
                      <span className="rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                        {selectedMediaIdx + 1} / {gem.media.length}
                      </span>
                    </div>

                    {/* Top Right Fullscreen Zoom Button */}
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Zoom gemstone photo"
                      className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#040F21]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur hover:bg-[#D4AF37] hover:text-[#071B38] transition-colors"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      Zoom
                    </button>

                    {/* Caption Footer */}
                    <p className="absolute bottom-3 left-3 right-3 truncate text-xs font-medium text-white/95">
                      {activeMedia.caption}
                    </p>
                  </>
                )}

                {/* Prev / Next Gallery Arrows */}
                <button
                  type="button"
                  aria-label="Previous media"
                  onClick={() =>
                    setSelectedMediaIdx((prev) => (prev === 0 ? gem.media.length - 1 : prev - 1))
                  }
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-[#071B38] transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next media"
                  onClick={() => setSelectedMediaIdx((prev) => (prev + 1) % gem.media.length)}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-[#071B38] transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Daraz-Style Thumbnail Strip (Photos + Video Reel) */}
              <div className="mt-3.5 grid grid-cols-5 gap-2.5">
                {gem.media.map((item, idx) => {
                  const active = idx === selectedMediaIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedMediaIdx(idx);
                        if (item.kind === "video") {
                          setVideoPlaying(true);
                        }
                      }}
                      className={`group/thumb relative overflow-hidden rounded-xl border-2 text-left transition-all ${
                        active
                          ? "border-[#0B43A8] ring-2 ring-[#0B43A8]/20"
                          : "border-[#E2E8F2] hover:border-[#D4AF37]"
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#040F21]">
                        <Image
                          src={item.src}
                          alt={item.label}
                          fill
                          unoptimized={item.src.startsWith("data:")}
                          className="object-cover"
                          sizes="120px"
                        />
                        {item.kind === "video" && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D4AF37] text-[#071B38] shadow">
                              <Play className="ml-0.5 h-3.5 w-3.5 fill-[#071B38]" />
                            </span>
                            <span className="mt-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                              VIDEO
                            </span>
                          </div>
                        )}
                      </div>
                      <p className="truncate bg-white px-1.5 py-1 text-center text-[10px] font-semibold text-[#334155]">
                        {item.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Quick Optical Summary Pills under Gallery */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3 text-center">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Carat Weight
                  </p>
                  <p className="cgx-numeric mt-0.5 text-sm font-bold text-[#071B38]">
                    {gem.weight}
                  </p>
                </div>
                <div className="border-x border-[#E2E8F2]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Treatment
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#087A60]">
                    {gem.unheated ? "Unheated" : "Disclosed"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Certificate
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#0B43A8]">{gem.specs.labName}</p>
                </div>
              </div>
            </div>

            {/* RIGHT 6 COLS: Daraz-Style Product Info, Live Price, Trade/Bid Box & Delivery */}
            <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-6">
              <div className="space-y-4">
                {/* Top Trust Badges + Watchlist / Share */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#071B38] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8CC6E]">
                      <Sparkles className="h-3 w-3" />
                      {gem.type}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[10px] font-bold text-[#087A60]">
                      <ShieldCheck className="h-3 w-3" />
                      {gem.grade}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F2] bg-[#F8FAFD] px-2.5 py-1 cgx-numeric text-[10px] font-semibold text-[#475569]">
                      <QrCode className="h-3 w-3 text-[#D4AF37]" />
                      {gem.passport}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleWatchlist}
                      aria-label={saved ? "Remove from watchlist" : "Save to watchlist"}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                        saved
                          ? "border-[#EA3943]/40 bg-[#FEF2F2] text-[#EA3943]"
                          : "border-[#E2E8F2] bg-white text-[#475569] hover:border-[#EA3943]/40 hover:text-[#EA3943]"
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${saved ? "fill-[#EA3943]" : ""}`} />
                      {saved ? "Saved" : "Watch"}
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F2] bg-white px-2.5 text-xs font-semibold text-[#475569] hover:border-[#0B43A8]/40 hover:text-[#0B43A8] transition-colors"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {copiedLink ? "Copied!" : "Share"}
                    </button>
                  </div>
                </div>

                {/* Title & Rating Line (Daraz Style) */}
                <div>
                  <h1 className="font-serif-luxury text-2xl font-bold leading-tight text-[#071B38] sm:text-3xl">
                    {gem.name}
                  </h1>
                  <p className="mt-1 text-xs font-medium text-[#475569]">{gem.headline}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <a
                      href="#gem-reviews"
                      className="inline-flex items-center gap-1 font-semibold text-[#0B43A8] hover:underline"
                    >
                      <span className="flex items-center">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= Math.round(gem.shop.rating)
                                ? "fill-[#D4AF37] text-[#D4AF37]"
                                : "text-[#CBD5E1]"
                            }`}
                          />
                        ))}
                      </span>
                      <span className="cgx-numeric font-bold text-[#071B38]">
                        {gem.shop.rating.toFixed(1)}
                      </span>
                      <span>({gem.shop.reviewCount} Ratings)</span>
                    </a>
                    <span className="text-[#CBD5E1]">|</span>
                    <a
                      href="#gem-qa"
                      className="font-medium text-[#0B43A8] hover:underline"
                    >
                      {questions.length} Answered Questions
                    </a>
                    <span className="text-[#CBD5E1]">|</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#475569]">
                      <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {gem.origin}, Sri Lanka
                    </span>
                  </div>
                </div>

                {/* Price Block */}
                <div className="rounded-2xl border border-[#DCE5F2] bg-gradient-to-r from-[#F8FAFD] to-[#FFFDF5] p-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        {bidCount > 0 ? `Current Highest Bid (${bidCount} Bids)` : "Verified Asking Price"}
                      </p>
                      <PriceDisplay
                        amountUsd={currentBidUsd}
                        showSecondary
                        className="mt-0.5 text-3xl text-[#071B38]"
                        secondaryClassName="text-xs text-[#64748B]"
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Price Per Carat
                      </p>
                      <p suppressHydrationWarning className="cgx-numeric text-sm font-bold text-[#0B43A8]">
                        {formatPrice(pricePerCaratUsd)} / ct
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactive Buy / Direct Offer / Live Bid Panel */}
                <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 shadow-2xs space-y-3.5">
                  {/* Action Mode Selector */}
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F1F5FA] p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setActionMode("buy");
                        setActionError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
                        actionMode === "buy"
                          ? "bg-[#071B38] text-white shadow-xs"
                          : "text-[#475569] hover:text-[#071B38]"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Buy Now
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActionMode("offer");
                        setActionError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
                        actionMode === "offer"
                          ? "bg-[#087A60] text-white shadow-xs"
                          : "text-[#475569] hover:text-[#071B38]"
                      }`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Trade Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActionMode("bid");
                        setActionError(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
                        actionMode === "bid"
                          ? "bg-[#D4AF37] text-[#071B38] shadow-xs"
                          : "text-[#475569] hover:text-[#071B38]"
                      }`}
                    >
                      <Gavel className="h-3.5 w-3.5" />
                      Live Bid
                    </button>
                  </div>

                  {!isAuthenticated ? (
                    <div className="rounded-xl border border-[#D4AF37]/40 bg-[#FFFDF5] p-4 text-center space-y-2.5">
                      <p className="text-xs font-bold text-[#071B38]">
                        Sign In Required to Buy, Send Trade Offers, or Place Live Bids
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        You can freely inspect all photos, 360° video, specs, and lab certificates.
                        Sign in to lock escrow or place a verified bid.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2 pt-1">
                        <Link href={loginRedirectHref}>
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-[#071B38] to-[#0B43A8] px-5 text-xs font-bold text-white"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Sign In to Trade
                          </Button>
                        </Link>
                        <Link href={registerRedirectHref}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                          >
                            Create Free Account
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ) : actionMode === "buy" ? (
                    <div className="space-y-3">
                      <p className="text-xs text-[#475569]">
                        Lock this stone atomically in CGX Escrow at{" "}
                        <strong className="text-[#071B38]">{formatPrice(gem.priceUsd)}</strong>.
                        Funds are only released after you receive &amp; verify the stone.
                      </p>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleReserveBuyNow()}
                          className="h-11 flex-1 bg-gradient-to-r from-[#071B38] to-[#0B43A8] text-sm font-bold text-white hover:opacity-95"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          {actionBusy ? "Locking Escrow..." : "Buy Now · Escrow Checkout"}
                        </Button>
                        {gem.liveStreamId && (
                          <Link href={`/auctions/${gem.liveStreamId}`}>
                            <Button
                              type="button"
                              variant="outline"
                              className="h-11 w-full sm:w-auto border-[#EA3943]/40 bg-[#FEF2F2] text-xs font-bold text-[#B42318] hover:bg-[#EA3943] hover:text-white"
                            >
                              <Radio className="h-3.5 w-3.5" />
                              Live Desk
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ) : actionMode === "offer" ? (
                    <form onSubmit={handleSendOffer} className="space-y-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="gem-offer-price"
                            className="mb-1 block text-[11px] font-semibold text-[#475569]"
                          >
                            Your Offer ({currency})
                          </label>
                          <div className="relative">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 cgx-numeric text-xs font-bold text-[#087A60]">
                              {meta.symbol}
                            </span>
                            <Input
                              id="gem-offer-price"
                              type="number"
                              min={1}
                              step="any"
                              value={offerInput}
                              onChange={(e) => setOfferInput(e.target.value)}
                              className="pl-10 cgx-numeric font-bold"
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="gem-offer-note"
                            className="mb-1 block text-[11px] font-semibold text-[#475569]"
                          >
                            Note to Dealer (Optional)
                          </label>
                          <Input
                            id="gem-offer-note"
                            type="text"
                            value={offerNote}
                            onChange={(e) => setOfferNote(e.target.value)}
                            placeholder="e.g. Request daylight video"
                          />
                        </div>
                      </div>
                      <Button
                        type="submit"
                        className="h-11 w-full bg-[#087A60] text-sm font-bold text-white hover:bg-[#06634D]"
                      >
                        <ArrowLeftRight className="h-4 w-4" />
                        Send Direct Trade Offer to {gem.shop.name}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handlePlaceBid} className="space-y-2.5">
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative flex-1">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 cgx-numeric text-xs font-bold text-[#9A7414]">
                            {meta.symbol}
                          </span>
                          <Input
                            type="number"
                            min={1}
                            step="any"
                            value={bidInput}
                            onChange={(e) => setBidInput(e.target.value)}
                            className="h-11 pl-10 cgx-numeric text-base font-bold"
                            required
                          />
                        </div>
                        <Button
                          type="submit"
                          className="h-11 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-6 text-sm font-bold text-[#071B38] hover:opacity-95"
                        >
                          <Gavel className="h-4 w-4" />
                          Place Bid
                        </Button>
                      </div>
                      {gem.liveStreamId && (
                        <Link
                          href={`/auctions/${gem.liveStreamId}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B43A8] hover:underline"
                        >
                          <Radio className="h-3.5 w-3.5 text-[#EA3943]" />
                          Or enter {gem.shop.name}&apos;s Live Video Auction Room →
                        </Link>
                      )}
                    </form>
                  )}

                  {actionError && (
                    <p className="rounded-lg border border-[#EA3943]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B42318]">
                      {actionError}
                    </p>
                  )}
                  {actionSuccess && (
                    <div className="space-y-2 rounded-xl border border-[#16C784]/35 bg-[#ECFDF5] px-3.5 py-3 text-xs font-semibold text-[#065F46]">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C784]" />
                        <span>{actionSuccess}</span>
                      </div>
                      <Link
                        href="/my-trades"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#071B38] px-3 py-1.5 text-[11px] font-bold text-[#E8CC6E] hover:bg-[#0B43A8] hover:text-white transition-colors"
                      >
                        View My Bids &amp; Accepted Trades →
                      </Link>
                    </div>
                  )}
                </div>

                {/* Daraz-Style Delivery, Protection & Verified Seller Block */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3.5 space-y-2 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Delivery &amp; Buyer Protection
                    </p>
                    <div className="flex items-start gap-2 text-[#334155]">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B43A8]" />
                      <span>
                        <strong>Brinks / Malca-Amit / DHL:</strong> 3–7 days insured global delivery
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[#334155]">
                      <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#087A60]" />
                      <span>
                        <strong>7-Day Lab Return:</strong> 100% Escrow refund if report mismatches
                      </span>
                    </div>
                  </div>

                  {/* Verified Dealer Mini-Card */}
                  <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3.5 text-xs">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gem.shop.avatarBg} text-xs font-bold text-[#F6E299] ring-2 ring-[#D4AF37]/40`}
                      >
                        {gem.shop.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 truncate font-bold text-[#071B38]">
                          {gem.shop.name}
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-[#0B43A8] text-white" />
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {gem.dealerCompletedTrades}+ trades · Replies {gem.dealerResponseTime}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/dealers/${gem.shop.slug}`}
                      className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white py-1.5 text-[11px] font-bold text-[#071B38] hover:border-[#0B43A8] hover:text-[#0B43A8] transition-colors"
                    >
                      <Store className="h-3.5 w-3.5" />
                      Visit Verified Dealer Storefront
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════ DARAZ-STYLE DESCRIPTION & SPECIFICATIONS ═══════════════════ */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Product Description & Highlights (7 cols) */}
          <div className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs lg:col-span-7 space-y-5">
            <div className="border-b border-[#E2E8F2] pb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                Product Details
              </p>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38]">
                Description &amp; Gemologist Highlights
              </h2>
            </div>

            <ul className="space-y-2.5 text-sm text-[#334155]">
              {gem.highlights.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#087A60]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] p-4 text-sm leading-relaxed text-[#3B4E6B]">
              {gem.description}
            </div>

            {/* Digital Gem Passport Authenticity Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D4AF37]/40 bg-gradient-to-r from-[#071B38] to-[#0B2A5B] p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#E8CC6E]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                    CGX Digital Gem Passport · Verified
                  </p>
                  <p className="text-sm font-bold text-white">
                    {gem.specs.passportId} · {gem.specs.labReportNo}
                  </p>
                  <p className="text-[11px] text-[#B8D5F5]">
                    NGJA Export License: {gem.dealerNgjaLicense} · Physical Vault Verified
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16C784]/20 px-3 py-1 text-xs font-bold text-[#8EE6C1]">
                <ShieldCheck className="h-4 w-4" />
                100% Authentic
              </span>
            </div>
          </div>

          {/* Daraz-Style Gemological Specification Table (5 cols) */}
          <div className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs lg:col-span-5">
            <div className="border-b border-[#E2E8F2] pb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087A60]">
                Technical Sheet
              </p>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38]">
                Gemological Specifications
              </h2>
            </div>

            <dl className="mt-4 divide-y divide-[#EDF1F7] text-xs">
              {[
                ["Species", gem.specs.species],
                ["Variety", gem.specs.variety],
                ["Carat Weight", gem.specs.caratWeight],
                ["Dimensions", gem.specs.dimensionsMm],
                ["Shape & Cut", gem.specs.shapeAndCut],
                ["Color Grade", gem.specs.colorGrade],
                ["Clarity", gem.specs.clarity],
                ["Treatment", gem.specs.treatment],
                ["Origin", gem.specs.origin],
                ["Refractive Index", gem.specs.refractiveIndex],
                ["Specific Gravity", gem.specs.specificGravity],
                ["Laboratory", `${gem.specs.labName} (${gem.specs.labReportNo})`],
                ["Digital Passport", gem.specs.passportId],
                ["Lot SKU", gem.specs.sku],
              ].map(([label, value], idx) => (
                <div
                  key={label}
                  className={`grid grid-cols-12 gap-2 px-2.5 py-2.5 ${
                    idx % 2 === 0 ? "bg-[#F8FAFD]" : "bg-white"
                  }`}
                >
                  <dt className="col-span-5 font-semibold text-[#64748B]">{label}</dt>
                  <dd className="col-span-7 font-bold text-[#071B38]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ═══════════════════ DARAZ-STYLE RATINGS, REVIEWS & COMMENTS ═══════════════════ */}
        <section
          id="gem-reviews"
          className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs space-y-6"
        >
          <div className="border-b border-[#E2E8F2] pb-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A7414]">
              Verified Collector Feedback
            </p>
            <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38]">
              Ratings, Reviews &amp; Comments ({reviews.length})
            </h2>
          </div>

          {/* Rating Breakdown Summary (Always visible) */}
          <div className="grid gap-6 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#FFFDF5] to-[#FEF7DC] p-5 text-center">
              <p className="cgx-numeric text-5xl font-extrabold text-[#071B38]">
                {gem.shop.rating.toFixed(1)}
                <span className="text-xl font-semibold text-[#64748B]">/5</span>
              </p>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-5 w-5 ${
                      star <= Math.round(gem.shop.rating)
                        ? "fill-[#D4AF37] text-[#D4AF37]"
                        : "text-[#CBD5E1]"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#475569]">
                {gem.shop.reviewCount} Verified Dealer &amp; Lot Ratings
              </p>
            </div>

            <div className="sm:col-span-8 space-y-2">
              {RATING_BARS.map((row) => (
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

          {/* Auth-Gated Review Submission + Collector Comments Feed */}
          {isAuthenticated && user ? (
            <div className="space-y-5">
              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl border border-[#E2E8F2] bg-[#F8FAFD] p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#071B38]">
                      Write a Comment or Rating on This Stone
                    </h3>
                    <p className="text-[11px] text-[#64748B]">
                      Posting as{" "}
                      <strong className="text-[#071B38]">
                        {user.firstName} {user.lastName}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F2] bg-white px-3 py-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const lit = star <= (hoverRating || newRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setNewRating(star)}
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
                      {newRating}.0
                    </span>
                  </div>
                </div>

                <textarea
                  required
                  rows={3}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder={`Share your feedback or inspection comment on ${gem.name}...`}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#071B38] placeholder:text-[#64748B] focus:border-[#0B43A8] focus:outline-none"
                />

                {reviewSubmitted && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#087A60]">
                    <CheckCircle2 className="h-4 w-4" />
                    Your rating and comment are now live!
                  </p>
                )}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    className="bg-[#071B38] px-5 text-xs font-bold text-white hover:bg-[#0B43A8]"
                  >
                    <Send className="h-3.5 w-3.5 text-[#E8CC6E]" />
                    Post Review &amp; Rating
                  </Button>
                </div>
              </form>

              <div className="divide-y divide-[#EDF1F7]">
                {reviews.map((rev) => (
                  <article key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0B43A8] to-[#071B38] text-xs font-bold text-[#F6E299]">
                          {rev.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#071B38]">{rev.author}</p>
                            {rev.verifiedPurchase && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#087A60]">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified Member
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#64748B]">
                            {rev.location} · {rev.dateLabel}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${
                              s <= rev.rating
                                ? "fill-[#D4AF37] text-[#D4AF37]"
                                : "text-[#CBD5E1]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-[#3B4E6B]">{rev.comment}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#FFFDF5] p-7 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#071B38] text-[#E8CC6E]">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="font-serif-luxury text-lg font-bold text-[#071B38]">
                Sign In to View {reviews.length} Comments &amp; Post Ratings
              </h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-[#64748B]">
                Collector reviews, inspection comments, and star ratings are reserved for verified
                signed-in CGX members.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <Link href={loginRedirectHref}>
                  <Button className="bg-[#071B38] px-5 text-xs font-bold text-white hover:bg-[#0B43A8]">
                    <Lock className="h-3.5 w-3.5" />
                    Sign In to Unlock Comments
                  </Button>
                </Link>
                <Link href={registerRedirectHref}>
                  <Button variant="outline" className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]">
                    Create Free Account
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* ═══════════════════ DARAZ-STYLE Q&A SECTION ═══════════════════ */}
        <section
          id="gem-qa"
          className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F2] pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                Buyer &amp; Seller Q&amp;A
              </p>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-[#071B38]">
                Questions About This Gemstone ({questions.length})
              </h2>
            </div>
            <MessageCircleQuestion className="h-5 w-5 text-[#0B43A8]" />
          </div>

          {isAuthenticated && user ? (
            <div className="space-y-5">
              <form onSubmit={handleSubmitQuestion} className="flex flex-col gap-2 sm:flex-row">
                <Input
                  type="text"
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder={`Ask ${gem.shop.name} a question about ${gem.name} (cut, lab cert, shipping)...`}
                  className="h-11 flex-1"
                  required
                />
                <Button
                  type="submit"
                  className="h-11 bg-[#0B43A8] px-6 text-xs font-bold text-white hover:bg-[#071B38]"
                >
                  Ask Dealer
                </Button>
              </form>

              {questionSubmitted && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#087A60]">
                  <CheckCircle2 className="h-4 w-4" />
                  Your question has been posted and sent to {gem.shop.name}!
                </p>
              )}

              <div className="divide-y divide-[#EDF1F7]">
                {questions.map((qa) => (
                  <div key={qa.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B43A8]/10 text-xs font-extrabold text-[#0B43A8]">
                        Q
                      </span>
                      <div>
                        <p className="font-semibold text-[#071B38]">{qa.question}</p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          {qa.asker} · {qa.askedAt}
                        </p>
                      </div>
                    </div>

                    {qa.answer ? (
                      <div className="ml-8 flex items-start gap-2.5 rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] p-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#087A60]/15 text-xs font-extrabold text-[#087A60]">
                          A
                        </span>
                        <div>
                          <p className="text-xs leading-relaxed text-[#334155]">{qa.answer}</p>
                          <p className="mt-1 text-[10px] font-semibold text-[#087A60]">
                            {qa.answeredBy} (Verified Dealer) · {qa.answeredAt}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="ml-8 text-xs italic text-[#64748B]">
                        Awaiting verified dealer reply (typically {gem.dealerResponseTime})...
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 shrink-0 text-[#0B43A8]" />
                <p className="text-xs text-[#475569]">
                  Sign in to view answered Q&amp;As and ask{" "}
                  <strong className="text-[#071B38]">{gem.shop.name}</strong> questions directly.
                </p>
              </div>
              <Link href={loginRedirectHref} className="shrink-0">
                <Button size="sm" className="bg-[#071B38] text-xs font-bold text-white">
                  Sign In to Ask &amp; View Q&amp;A
                </Button>
              </Link>
            </div>
          )}
        </section>

        {/* ═══════════════════ RELATED GEMSTONES ("YOU MAY ALSO LIKE") ═══════════════════ */}
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-luxury text-xl font-bold text-[#071B38]">
              Similar Certified Ceylon Gemstones
            </h2>
            <Link
              href="/marketplace"
              className="text-xs font-bold text-[#0B43A8] hover:underline"
            >
              Browse Full Vault →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedGems.map((item) => (
              <Link
                key={item.id}
                href={`/marketplace/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040F21]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 25vw"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#040F21]/80 px-2 py-0.5 text-[10px] font-semibold text-[#E8CC6E] backdrop-blur">
                    {item.weight}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold text-[#087A60]">{item.grade}</p>
                  <h3 className="font-serif-luxury mt-1 truncate text-sm font-bold text-[#071B38] group-hover:text-[#0B43A8]">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">{item.shop.name}</p>
                  <PriceDisplay
                    amountUsd={item.priceUsd}
                    className="mt-2 text-sm text-[#071B38]"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen Photo Lightbox Modal */}
      {lightboxOpen && activeMedia.kind === "image" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Full resolution gemstone image"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeMedia.src}
              alt={activeMedia.caption}
              fill
              className="object-contain"
              sizes="100vw"
            />
            <p className="absolute bottom-4 left-4 right-4 rounded-xl bg-black/75 px-4 py-2 text-center text-xs font-medium text-white backdrop-blur">
              {activeMedia.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
