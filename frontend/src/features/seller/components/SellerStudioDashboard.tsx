"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Store,
  Plus,
  Package,
  Gavel,
  Radio,
  CheckCircle2,
  ArrowLeftRight,
  Trash2,
  QrCode,
  ShieldCheck,
  Upload,
  Loader2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  XCircle,
  Send,
  Sparkles,
} from "lucide-react";
import type { SellerLiveBroadcastState, SellerStudioPayload, UserTradeRecord } from "@cgx/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useAuth } from "@/hooks/useAuth";
import { GEM_ORIGINS, GEM_VARIETIES } from "@/features/marketplace/data/gem-listings";
import {
  apiArchiveSellerListing,
  apiGetSellerStudio,
  apiPublishSellerListing,
  apiSendSellerTradeDecision,
} from "@/features/seller/api/seller.api";
import { SellerLiveBroadcastDesk } from "@/features/seller/components/SellerLiveBroadcastDesk";

type StudioTab = "vault" | "offers" | "live";

const SAMPLE_STUDIO_PHOTOS = [
  { label: "Blue Sapphire", src: "/images/gemstones/royal-blue-sapphire.jpg" },
  { label: "Padparadscha", src: "/images/gemstones/padparadscha-sapphire.jpg" },
  { label: "Ceylon Ruby", src: "/images/gemstones/ceylon-ruby.jpg" },
  { label: "Cat's Eye", src: "/images/gemstones/cats-eye.jpg" },
  { label: "Alexandrite", src: "/images/gemstones/ceylon-alexandrite.jpg" },
];

export function SellerStudioDashboard() {
  const router = useRouter();
  const params = useParams<{ businessId?: string }>();
  const searchParams = useSearchParams();
  const { user, accessToken } = useAuth();
  const business = user?.sellerBusiness;
  const baseHref = `/seller/${params?.businessId ?? business?.businessId ?? "studio"}/dashboard`;

  const urlTabParam = searchParams.get("tab");
  const urlAction = searchParams.get("action");
  const activeUrlTab: StudioTab =
    urlTabParam === "offers" || urlTabParam === "live" ? urlTabParam : "vault";

  const [tab, setTabState] = useState<StudioTab>(activeUrlTab);
  const [prevUrlTab, setPrevUrlTab] = useState<StudioTab>(activeUrlTab);
  const [prevUrlAction, setPrevUrlAction] = useState<string | null>(urlAction);
  const [studio, setStudio] = useState<SellerStudioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add New Gemstone Form state
  const [showAddForm, setShowAddForm] = useState(urlAction === "add");

  // Sync React state cleanly when user clicks Seller Navbar links (?tab=... & ?action=add)
  if (activeUrlTab !== prevUrlTab) {
    setPrevUrlTab(activeUrlTab);
    setTabState(activeUrlTab);
  }
  if (urlAction !== prevUrlAction) {
    setPrevUrlAction(urlAction);
    if (urlAction === "add") {
      setShowAddForm(true);
    }
  }

  const setTab = (nextTab: StudioTab, openAdd = false) => {
    setTabState(nextTab);
    if (openAdd) setShowAddForm(true);
    const query = openAdd ? `?tab=${nextTab}&action=add` : `?tab=${nextTab}`;
    router.replace(`${baseHref}${query}`, { scroll: false });
  };
  const [publishing, setPublishing] = useState(false);
  const [gemName, setGemName] = useState("");
  const [gemType, setGemType] = useState<string>("Blue Sapphire");
  const [gemWeight, setGemWeight] = useState("");
  const [gemPriceUsd, setGemPriceUsd] = useState("");
  const [gemOrigin, setGemOrigin] = useState<string>("Ratnapura");
  const [gemLab, setGemLab] = useState("GIA");
  const [gemGrade, setGemGrade] = useState("AAA");
  const [gemDimensions, setGemDimensions] = useState("");
  const [gemCut, setGemCut] = useState("Ceylon Oval Mixed Cut");
  const [gemUnheated, setGemUnheated] = useState(true);
  const [gemIsAuction, setGemIsAuction] = useState(false);
  const [gemDescription, setGemDescription] = useState("");
  const [gemImage, setGemImage] = useState(SAMPLE_STUDIO_PHOTOS[0].src);

  // Seller Counter-Offer state
  const [busyTradeId, setBusyTradeId] = useState<string | null>(null);
  const [counterTradeId, setCounterTradeId] = useState<string | null>(null);
  const [counterPriceUsd, setCounterPriceUsd] = useState("");
  const [counterNote, setCounterNote] = useState("");

  const refreshStudio = useCallback(async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const payload = await apiGetSellerStudio(accessToken);
      setStudio(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Seller Studio.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;

    apiGetSellerStudio(accessToken)
      .then((payload) => {
        if (!cancelled) {
          setStudio(payload);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load Seller Studio.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const handlePhotoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError("Please choose an image smaller than 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setGemImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishGem = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setError(null);
    setNotice(null);

    const parsedPrice = Number(gemPriceUsd);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a valid Asking Price in USD.");
      return;
    }

    setPublishing(true);
    try {
      const created = await apiPublishSellerListing(
        {
          name: gemName.trim(),
          type: gemType,
          weight: gemWeight.trim(),
          priceUsd: parsedPrice,
          origin: gemOrigin,
          labName: gemLab,
          qualityGrade: gemGrade,
          dimensionsMm: gemDimensions.trim(),
          shapeAndCut: gemCut.trim() || "Ceylon Oval Mixed Cut",
          clarity: "Eye-Clean (VVS)",
          unheated: gemUnheated,
          isAuction: gemIsAuction,
          description: gemDescription.trim(),
          image: gemImage,
          galleryImages: [gemImage],
        },
        accessToken
      );

      setGemName("");
      setGemWeight("");
      setGemPriceUsd("");
      setGemDimensions("");
      setGemDescription("");
      setShowAddForm(false);
      await refreshStudio();
      setNotice(
        `Published "${created.name}" (${created.passport}) live! Buyers can now inspect, bid, and send trade offers on CGX Marketplace.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish gemstone.");
    } finally {
      setPublishing(false);
    }
  };

  const handleArchiveListing = async (listingId: string, name: string) => {
    if (!accessToken) return;
    setError(null);
    setNotice(null);
    try {
      await apiArchiveSellerListing(listingId, accessToken);
      await refreshStudio();
      setNotice(`Removed "${name}" from active Marketplace listings.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove listing.");
    }
  };

  const handleSellerDecision = async (
    trade: UserTradeRecord,
    decision: "accept" | "counter" | "decline",
    counterAmountUsd?: number,
    note?: string
  ) => {
    if (!accessToken) return;
    setBusyTradeId(trade.id);
    setError(null);
    setNotice(null);
    try {
      await apiSendSellerTradeDecision(
        trade.id,
        {
          decision,
          ...(counterAmountUsd !== undefined ? { counterAmountUsd } : {}),
          ...(note ? { note } : {}),
        },
        accessToken
      );
      setCounterTradeId(null);
      setCounterPriceUsd("");
      setCounterNote("");
      await refreshStudio();
      setNotice(
        decision === "accept"
          ? `Accepted trade on ${trade.gemName}! Buyer's My Trades screen updated immediately.`
          : decision === "counter"
            ? `Sent Counter-Offer of $${counterAmountUsd?.toLocaleString()} on ${trade.gemName}! Buyer now sees your return price in My Trades.`
            : `Declined offer on ${trade.gemName}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit seller decision.");
    } finally {
      setBusyTradeId(null);
    }
  };

  const handleLiveStateUpdate = (next: SellerLiveBroadcastState) => {
    setStudio((prev) => (prev ? { ...prev, liveSession: next } : prev));
    setNotice(
      next.isLive
        ? `Your showroom "${next.dealerName}" is now LIVE on CGX Auctions!`
        : "Live broadcast ended cleanly."
    );
  };

  const listings = studio?.listings ?? [];
  const incomingTrades = studio?.incomingTrades ?? [];
  const summary = studio?.summary ?? {
    publishedListings: 0,
    incomingPendingOffers: 0,
    activeBidsReceived: 0,
    acceptedTradesCount: 0,
    totalRevenuePotentialUsd: 0,
  };

  return (
    <div className="pb-16">
      {/* Top Luxury Seller Studio Hero Strip */}
      <section className="border-b border-[#D4AF37]/25 bg-gradient-to-r from-[#040F21] via-[#071B38] to-[#083B33] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16C784]/40 bg-[#16C784]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#8EE6C1]">
                  <Store className="h-3.5 w-3.5" />
                  Seller Studio · {business?.kybStatus ?? "Verified"}
                </span>
                {business?.ngjaLicense && (
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 cgx-numeric text-[11px] font-semibold text-[#E8CC6E]">
                    {business.ngjaLicense}
                  </span>
                )}
                {business?.brNumber && (
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 cgx-numeric text-[11px] font-semibold text-[#B8D5F5]">
                    BR: {business.brNumber}
                  </span>
                )}
                {business?.nicNumber && (
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 cgx-numeric text-[11px] font-semibold text-[#B8D5F5]">
                    NIC Verified: ••••{business.nicNumber.slice(-4)}
                  </span>
                )}
              </div>
              <h1 className="font-serif-luxury mt-2 text-2xl font-bold text-white sm:text-3xl">
                {business?.businessName ?? "Ceylon Gem Seller Studio"}
              </h1>
              <p className="mt-1 text-xs text-[#CBD9EE] sm:text-sm">
                Publish certified gemstones live to CGX Marketplace, approve or counter buyer offers
                in real time, and broadcast live camera inspections.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refreshStudio()}
                disabled={loading}
                className="border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setTab("vault", true)}
                className="bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38] hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
                Publish New Gem
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setTab("live")}
                className="bg-[#EA3943] text-xs font-bold text-white hover:bg-[#C81E28]"
              >
                <Radio className="h-3.5 w-3.5" />
                {studio?.liveSession.isLive ? "Live Now" : "Live Video Desk"}
              </Button>
            </div>
          </div>

          {/* 4 Live Seller KPI Cards */}
          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setTab("vault")}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left backdrop-blur hover:border-[#D4AF37]/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#B8D5F5]">Published Gems</span>
                <Package className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.publishedListings}
              </p>
              <p className="mt-0.5 text-[11px] text-[#9BB4D8]">Live on CGX Marketplace</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("offers")}
              className="rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 p-4 text-left backdrop-blur hover:border-[#D4AF37] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#F6E299]">Incoming Offers</span>
                <ArrowLeftRight className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.incomingPendingOffers}
              </p>
              <p className="mt-0.5 text-[11px] text-[#F6E299]">Waiting for your reply</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("offers")}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left backdrop-blur hover:border-[#D4AF37]/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#B8D5F5]">Active Bids</span>
                <Gavel className="h-4 w-4 text-[#93C5FD]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.activeBidsReceived}
              </p>
              <p className="mt-0.5 text-[11px] text-[#9BB4D8]">Live buyer bids placed</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("offers")}
              className="rounded-2xl border border-[#16C784]/35 bg-[#16C784]/12 p-4 text-left backdrop-blur hover:border-[#16C784] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#A7F3D0]">Accepted Trades</span>
                <CheckCircle2 className="h-4 w-4 text-[#16C784]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.acceptedTradesCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#A7F3D0]">Locked for Escrow settlement</p>
            </button>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Studio Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE5F2] bg-white p-2 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "vault", label: "My Gem Vault & Listings", count: listings.length },
                { id: "offers", label: "Incoming Bids & Offers", count: incomingTrades.length },
                {
                  id: "live",
                  label: "Live Video Broadcast Desk",
                  count: studio?.liveSession.isLive ? 1 : 0,
                },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    active
                      ? "bg-[#071B38] text-white shadow-xs"
                      : "text-[#475569] hover:bg-[#F1F5FA] hover:text-[#071B38]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`cgx-numeric rounded-full px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-[#D4AF37] text-[#071B38]" : "bg-[#E2E8F2] text-[#475569]"
                    }`}
                  >
                    {item.id === "live"
                      ? studio?.liveSession.isLive
                        ? "LIVE"
                        : "OFF"
                      : item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <Link
            href="/my-trades"
            className="px-3 text-xs font-bold text-[#0B43A8] hover:underline"
          >
            Switch to Buyer My Trades →
          </Link>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/30 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B42318]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-[#16C784]/40 bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C784]" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCE5F2] bg-white py-20 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#087A60]" />
            <p className="mt-3 text-xs font-semibold text-[#64748B]">
              Loading your Seller Studio...
            </p>
          </div>
        ) : tab === "vault" ? (
          <div className="space-y-6">
            {/* Expandable Publish New Gemstone Form */}
            {showAddForm && (
              <form
                onSubmit={handlePublishGem}
                className="rounded-2xl border border-[#D4AF37]/45 bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F2] pb-3.5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087A60]">
                      Auto Digital Gem Passport · Instant Marketplace Publish
                    </p>
                    <h2 className="font-serif-luxury mt-0.5 text-xl font-bold text-[#071B38]">
                      Publish New Certified Ceylon Gemstone
                    </h2>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddForm(false)}
                  >
                    Close Form
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Photo Upload / Studio Sample Picker */}
                  <div className="space-y-3 lg:col-span-4">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCE5F2] bg-[#040F21]">
                      <Image
                        src={gemImage}
                        alt="Gemstone preview"
                        fill
                        unoptimized={gemImage.startsWith("data:")}
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 33vw"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#0B43A8]/45 bg-[#EFF6FF] px-3 py-2.5 text-xs font-bold text-[#0B43A8] hover:bg-[#DBEAFE] transition-colors">
                      <Upload className="h-4 w-4" />
                      Upload Gemstone Photo (JPG / PNG)
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoFileChange}
                        className="hidden"
                      />
                    </label>

                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold text-[#64748B]">
                        Or pick a studio sample photo:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SAMPLE_STUDIO_PHOTOS.map((sample) => (
                          <button
                            key={sample.label}
                            type="button"
                            onClick={() => setGemImage(sample.src)}
                            className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${
                              gemImage === sample.src
                                ? "border-[#0B43A8] bg-[#0B43A8] text-white"
                                : "border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0B43A8]"
                            }`}
                          >
                            {sample.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Specs & Pricing Inputs */}
                  <div className="space-y-3.5 lg:col-span-8">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Gemstone Title *
                        </label>
                        <Input
                          value={gemName}
                          onChange={(e) => setGemName(e.target.value)}
                          placeholder="e.g. Ratnapura Royal Blue Sapphire"
                          required
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Gemstone Variety *
                        </label>
                        <select
                          value={gemType}
                          onChange={(e) => setGemType(e.target.value)}
                          className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#071B38]"
                        >
                          {GEM_VARIETIES.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Carat Weight *
                        </label>
                        <Input
                          value={gemWeight}
                          onChange={(e) => setGemWeight(e.target.value)}
                          placeholder="3.85 ct"
                          required
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Asking Price (USD) *
                        </label>
                        <Input
                          type="number"
                          min={50}
                          value={gemPriceUsd}
                          onChange={(e) => setGemPriceUsd(e.target.value)}
                          placeholder="12500"
                          required
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Origin Region *
                        </label>
                        <select
                          value={gemOrigin}
                          onChange={(e) => setGemOrigin(e.target.value)}
                          className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#071B38]"
                        >
                          {GEM_ORIGINS.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Lab Certificate *
                        </label>
                        <select
                          value={gemLab}
                          onChange={(e) => setGemLab(e.target.value)}
                          className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#071B38]"
                        >
                          {["GIA", "GRS", "SSEF", "Gübelin", "NGJA", "CGL"].map((lab) => (
                            <option key={lab} value={lab}>
                              {lab}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Quality Grade
                        </label>
                        <select
                          value={gemGrade}
                          onChange={(e) => setGemGrade(e.target.value)}
                          className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#071B38]"
                        >
                          {["AAA", "AA+", "AA", "Investment Grade"].map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Shape &amp; Cut
                        </label>
                        <Input
                          value={gemCut}
                          onChange={(e) => setGemCut(e.target.value)}
                          placeholder="Ceylon Oval Mixed Cut"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                          Dimensions (mm)
                        </label>
                        <Input
                          value={gemDimensions}
                          onChange={(e) => setGemDimensions(e.target.value)}
                          placeholder="10.2 × 8.1 × 5.4 mm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#334155]">
                        Gemstone Description &amp; Highlights *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={gemDescription}
                        onChange={(e) => setGemDescription(e.target.value)}
                        placeholder="Describe color brilliance, clarity, origin mine story, lab certificate verification, and ideal setting..."
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#071B38] placeholder:text-[#94A3B8] focus:border-[#0B43A8] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#334155]">
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={gemUnheated}
                            onChange={(e) => setGemUnheated(e.target.checked)}
                            className="h-4 w-4 accent-[#087A60]"
                          />
                          100% Unheated / Natural
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={gemIsAuction}
                            onChange={(e) => setGemIsAuction(e.target.checked)}
                            className="h-4 w-4 accent-[#D4AF37]"
                          />
                          Enable Live Auction Bidding
                        </label>
                      </div>

                      <Button
                        type="submit"
                        disabled={publishing}
                        className="bg-gradient-to-r from-[#071B38] to-[#087A60] px-6 text-xs font-bold text-white hover:opacity-95"
                      >
                        {publishing ? (
                          <>
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            Publishing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-1.5 h-4 w-4 text-[#E8CC6E]" />
                            Publish Live to Marketplace
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Seller's Published Gemstones List */}
            {listings.length === 0 ? (
              <div className="rounded-2xl border border-[#DCE5F2] bg-white px-6 py-16 text-center shadow-2xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087A60]/10 text-[#087A60]">
                  <Package className="h-6 w-6" />
                </div>
                <h2 className="font-serif-luxury mt-4 text-xl font-bold text-[#071B38]">
                  Your Seller Gem Vault is Empty
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B]">
                  Publish your first certified Ceylon gemstone — CGX will automatically issue a
                  Digital Gem Passport and list it live in the public Marketplace immediately.
                </p>
                <Button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="mt-6 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38]"
                >
                  <Plus className="h-4 w-4" />
                  Publish Your First Gemstone
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((item) => (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-2xs"
                  >
                    <div className="relative aspect-[4/3] w-full bg-[#040F21]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized={item.image.startsWith("data:")}
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#087A60] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        LIVE IN VAULT
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 cgx-numeric text-[10px] font-bold text-[#E8CC6E]">
                        <QrCode className="h-3 w-3" />
                        {item.passport}
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <p className="text-[11px] font-semibold text-[#087A60]">
                          {item.grade} · {item.origin}
                        </p>
                        <h3 className="font-serif-luxury mt-0.5 truncate text-base font-bold text-[#071B38]">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          {item.weight} · {item.type}
                        </p>
                      </div>

                      <div className="flex items-end justify-between border-t border-[#EDF1F7] pt-3">
                        <PriceDisplay
                          amountUsd={item.priceUsd}
                          showSecondary
                          className="text-base text-[#071B38]"
                          secondaryClassName="text-[10px] text-[#64748B]"
                        />

                        <div className="flex items-center gap-1.5">
                          <Link href={`/marketplace/${item.id}`}>
                            <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs">
                              View
                              <ExternalLink className="ml-1 h-3 w-3" />
                            </Button>
                          </Link>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleArchiveListing(item.id, item.name)}
                            aria-label="Remove listing"
                            className="h-8 px-2 border-[#EA3943]/30 text-[#B42318] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : tab === "offers" ? (
          /* TAB 2: REAL INCOMING BUYER BIDS & TRADE OFFERS INBOX */
          <div className="space-y-4">
            {incomingTrades.length === 0 ? (
              <div className="rounded-2xl border border-[#DCE5F2] bg-white px-6 py-16 text-center shadow-2xs">
                <ArrowLeftRight className="mx-auto h-10 w-10 text-[#94A3B8]" />
                <h2 className="font-serif-luxury mt-4 text-xl font-bold text-[#071B38]">
                  No Incoming Buyer Bids or Offers Yet
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B]">
                  Publish a gemstone in your Vault — when any CGX buyer places a bid, sends a
                  Direct Trade Offer, or clicks Buy Now on your stone, you can Accept or send a
                  Counter-Offer Price right here!
                </p>
              </div>
            ) : (
              incomingTrades.map((trade) => {
                const isBusy = busyTradeId === trade.id;
                const canDecide =
                  trade.status === "pending_seller" ||
                  trade.status === "leading" ||
                  trade.status === "countered";

                return (
                  <article
                    key={trade.id}
                    className="overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-2xs"
                  >
                    <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F2] bg-[#040F21]">
                          <Image
                            src={trade.gemImage}
                            alt={trade.gemName}
                            fill
                            unoptimized={trade.gemImage.startsWith("data:")}
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#071B38] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#E8CC6E]">
                              {trade.kind}
                            </span>
                            <span className="rounded-full border border-[#CBD5E1] bg-[#F8FAFD] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#334155]">
                              {trade.status}
                            </span>
                            <span className="cgx-numeric text-[11px] text-[#64748B]">
                              {trade.passportId}
                            </span>
                          </div>
                          <h3 className="font-serif-luxury truncate text-lg font-bold text-[#071B38]">
                            {trade.gemName} · {trade.gemWeight}
                          </h3>
                          {trade.note && (
                            <p className="text-xs text-[#475569]">&ldquo;{trade.note}&rdquo;</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-[#64748B]">
                            Your Ask
                          </p>
                          <PriceDisplay
                            amountUsd={trade.askPriceUsd}
                            className="text-sm text-[#64748B]"
                          />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-[#0B43A8]">
                            Buyer Bid / Offer
                          </p>
                          <PriceDisplay
                            amountUsd={trade.amountUsd}
                            showSecondary
                            className="text-lg text-[#071B38]"
                            secondaryClassName="text-[10px] text-[#64748B]"
                          />
                        </div>
                        {trade.counterOfferUsd !== null && (
                          <div>
                            <p className="text-[10px] font-bold uppercase text-[#926B07]">
                              Your Counter Sent
                            </p>
                            <PriceDisplay
                              amountUsd={trade.counterOfferUsd}
                              className="text-lg text-[#926B07]"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {canDecide && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[#EDF1F7] bg-[#F8FAFD] px-5 py-3">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void handleSellerDecision(trade, "accept")}
                          className="bg-[#087A60] text-xs font-bold text-white hover:bg-[#06634D]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Offer
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => {
                            setCounterTradeId(counterTradeId === trade.id ? null : trade.id);
                            setCounterPriceUsd(
                              String(Math.round((trade.amountUsd + trade.askPriceUsd) / 2))
                            );
                          }}
                          className="border-[#D4AF37] bg-[#FFFDF5] text-xs font-bold text-[#8A6100] hover:bg-[#FEF7E0]"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Send Counter-Offer Price
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => void handleSellerDecision(trade, "decline")}
                          className="border-[#EA3943]/35 text-xs font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </Button>
                      </div>
                    )}

                    {counterTradeId === trade.id && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const price = Number(counterPriceUsd);
                          if (!Number.isFinite(price) || price <= 0) return;
                          void handleSellerDecision(
                            trade,
                            "counter",
                            price,
                            counterNote.trim() || undefined
                          );
                        }}
                        className="flex flex-col gap-2.5 border-t border-[#D4AF37]/30 bg-[#FFFDF5] px-5 py-3.5 sm:flex-row sm:items-center"
                      >
                        <Input
                          type="number"
                          min={50}
                          value={counterPriceUsd}
                          onChange={(e) => setCounterPriceUsd(e.target.value)}
                          placeholder="Counter price (USD)"
                          className="h-9 max-w-[180px] bg-white font-bold"
                          required
                        />
                        <Input
                          type="text"
                          value={counterNote}
                          onChange={(e) => setCounterNote(e.target.value)}
                          placeholder="Optional note (e.g. Includes GIA report & insured Brinks courier)"
                          className="h-9 flex-1 bg-white"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={isBusy}
                          className="bg-[#071B38] text-xs font-bold text-[#E8CC6E]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send Return Price to Buyer
                        </Button>
                      </form>
                    )}

                    {(trade.status === "accepted" || trade.status === "escrow_paid") && (
                      <div className="flex items-center gap-2 border-t border-[#16C784]/25 bg-[#ECFDF5] px-5 py-2.5 text-xs font-semibold text-[#065F46]">
                        <ShieldCheck className="h-4 w-4 text-[#16C784]" />
                        {trade.status === "escrow_paid"
                          ? "Buyer funded Escrow — prepare insured Brinks / Malca-Amit shipment & NGJA export invoice."
                          : "Accepted! Waiting for buyer to confirm CGX Escrow payment."}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        ) : (
          /* TAB 3: REAL LIVE VIDEO BROADCAST DESK */
          studio &&
          accessToken && (
            <SellerLiveBroadcastDesk
              accessToken={accessToken}
              listings={listings}
              incomingTrades={incomingTrades}
              liveSession={studio.liveSession}
              onLiveSessionChange={handleLiveStateUpdate}
            />
          )
        )}
      </div>
    </div>
  );
}
