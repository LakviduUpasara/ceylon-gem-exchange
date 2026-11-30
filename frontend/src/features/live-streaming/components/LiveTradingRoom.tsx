"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  Gavel,
  ArrowLeftRight,
  BadgeCheck,
  Star,
  ShieldCheck,
  QrCode,
  ArrowLeft,
  Radio,
  Minus,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import type { LiveDealerStream } from "@/features/live-streaming/data/live-streams";

interface ChatMessage {
  id: string;
  sender: string;
  country: string;
  text: string;
  isBid?: boolean;
  isHost?: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    sender: "Nalin (Host)",
    country: "LK",
    text: "Welcome everyone! Holding Lot #401 under daylight lamp now — ask any questions or request mic to speak live.",
    isHost: true,
  },
  {
    id: "m2",
    sender: "Kenji T.",
    country: "JP",
    text: "Beautiful sunset tone! Can you tilt the stone 45° to check windowing?",
  },
  {
    id: "m3",
    sender: "Elena V.",
    country: "CH",
    text: "Placed verified bid on Lot #401 — GRS unheated report looks super clean!",
    isBid: true,
  },
];

export function LiveTradingRoom({ stream }: { stream: LiveDealerStream }) {
  const { currency, formatPrice, formatSecondary } = useCurrency();
  const [activeLotIndex, setActiveLotIndex] = useState(0);
  const [lotBidsUsd, setLotBidsUsd] = useState<Record<string, number>>(() =>
    Object.fromEntries(stream.lots.map((l) => [l.id, l.currentBidUsd]))
  );
  const [muted, setMuted] = useState(false);
  const [micRequested, setMicRequested] = useState(false);
  const [tradeTab, setTradeTab] = useState<"bid" | "offer">("bid");
  const [bidIncrementUsd, setBidIncrementUsd] = useState(500);
  const [offerUsd, setOfferUsd] = useState(() => Math.round(stream.lots[0].askPriceUsd * 0.92));
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const activeLot = stream.lots[activeLotIndex] ?? stream.lots[0];
  const currentBidUsd = lotBidsUsd[activeLot.id] ?? activeLot.currentBidUsd;

  // Bid Slider bounds (Monopoly-style horizontal price dial)
  const minBidInc = 100;
  const maxBidInc = 5000;
  const clampedBidInc = Math.min(maxBidInc, Math.max(minBidInc, bidIncrementUsd));
  const targetBidUsd = currentBidUsd + clampedBidInc;
  const bidSliderPercent = ((clampedBidInc - minBidInc) / (maxBidInc - minBidInc)) * 100;

  // Direct Offer Negotiation Slider bounds (70% to 110% of Ask Price)
  const minOfferUsd = Math.round((activeLot.askPriceUsd * 0.7) / 50) * 50;
  const maxOfferUsd = Math.round((activeLot.askPriceUsd * 1.1) / 50) * 50;
  const clampedOfferUsd = Math.min(maxOfferUsd, Math.max(minOfferUsd, offerUsd));
  const offerSliderPercent =
    ((clampedOfferUsd - minOfferUsd) / Math.max(1, maxOfferUsd - minOfferUsd)) * 100;
  const offerRatio = clampedOfferUsd / activeLot.askPriceUsd;

  const dealStrength =
    offerRatio >= 1
      ? { label: "Instant Deal Zone", color: "text-[#E8CC6E] bg-[#D4AF37]/15 border-[#D4AF37]/40" }
      : offerRatio >= 0.92
        ? { label: "Strong Offer", color: "text-[#16C784] bg-[#16C784]/15 border-[#16C784]/40" }
        : offerRatio >= 0.82
          ? { label: "Fair Trade", color: "text-[#93C5FD] bg-[#2878DB]/20 border-[#2878DB]/40" }
          : { label: "Opening Offer", color: "text-[#FCD34D] bg-[#F59E0B]/15 border-[#F59E0B]/35" };

  const selectLot = (idx: number) => {
    setActiveLotIndex(idx);
    const chosen = stream.lots[idx];
    if (chosen) {
      setBidIncrementUsd(500);
      setOfferUsd(Math.round((chosen.askPriceUsd * 0.92) / 50) * 50);
    }
  };

  const submitSliderBid = () => {
    setLotBidsUsd((prev) => ({ ...prev, [activeLot.id]: targetBidUsd }));
    setMessages((prev) => [
      ...prev,
      {
        id: `bid-${Date.now()}`,
        sender: "You",
        country: currency,
        text: `Placed bid ${formatPrice(targetBidUsd)} (+$${clampedBidInc.toLocaleString()}) on ${activeLot.lotNumber}`,
        isBid: true,
      },
    ]);
    setStatusNotice(
      `Bid locked at ${formatPrice(targetBidUsd)} ($${targetBidUsd.toLocaleString()} USD reference) — ready for PostgreSQL atomic commit.`
    );
    setBidIncrementUsd(500);
  };

  const submitDirectOffer = (e: FormEvent) => {
    e.preventDefault();
    setMessages((prev) => [
      ...prev,
      {
        id: `offer-${Date.now()}`,
        sender: "You (Direct Trade)",
        country: currency,
        text: `Proposed ${formatPrice(clampedOfferUsd)} (${dealStrength.label}) for ${activeLot.name}`,
        isBid: true,
      },
    ]);
    setStatusNotice(
      `Direct offer of ${formatPrice(clampedOfferUsd)} sent to ${stream.shopName} desk for live seller approval.`
    );
  };

  const sendChat = (e: FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "You",
        country: "BUYER",
        text,
      },
    ]);
    setChatInput("");
  };

  return (
    <div className="min-h-screen bg-[#040F21] text-white">
      {/* Top Showroom Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#05142B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/auctions"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8D5F5] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Live Showrooms
          </Link>
          <div className="flex items-center gap-3 text-xs text-[#9BB2D1]">
            <span className="inline-flex items-center gap-1.5 text-[#16C784] font-semibold">
              <Radio className="h-3.5 w-3.5" />
              LiveKit WebRTC Audio &amp; Video Ready
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{stream.language}</span>
          </div>
        </div>
      </div>

      {/* Main Split: Left Video + Gem Tray | Right Live Trading & Live Chat */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT 8 COLS: Live Dealer Video Stage + Desk Lot Tray */}
          <div className="lg:col-span-8 space-y-5">
            {/* Live Video Feed Frame */}
            <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-black shadow-2xl">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={activeLot.image}
                  alt={`${stream.shopName} showing ${activeLot.name} live`}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/90 via-transparent to-[#040F21]/65" />

                {/* Top Stream HUD: Shop DP + Name + LIVE + Viewers */}
                <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/65 py-1.5 pl-1.5 pr-4 backdrop-blur-md">
                    <div className="relative">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${stream.shopAvatarBg} text-xs font-bold text-[#F6E299] ring-2 ring-[#EA3943]`}
                      >
                        {stream.shopInitials}
                      </div>
                      <BadgeCheck className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 fill-[#2878DB] text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-white">{stream.shopName}</p>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#E8CC6E]">
                          <Star className="h-2.5 w-2.5 fill-[#D4AF37] text-[#D4AF37]" />
                          {stream.shopRating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#B8D5F5]">Host: {stream.hostName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA3943] px-3 py-1 text-xs font-bold text-white">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                      LIVE
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 cgx-numeric text-xs font-semibold text-white backdrop-blur-md">
                      <Eye className="h-3.5 w-3.5 text-[#B8D5F5]" />
                      {stream.viewers}
                    </span>
                  </div>
                </div>

                {/* Bottom Video Controls: Listen Audio + Request Mic to Speak + Active Stone Telemetry */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="cgx-numeric rounded bg-[#D4AF37] px-2 py-0.5 text-[10px] font-bold text-[#071B38]">
                        NOW ON DESK · {activeLot.lotNumber}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 text-[10px] font-medium text-[#16C784] backdrop-blur">
                        <ShieldCheck className="h-3 w-3" />
                        {activeLot.grade}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 cgx-numeric text-[10px] text-[#B8D5F5] backdrop-blur">
                        <QrCode className="h-3 w-3 text-[#D4AF37]" />
                        {activeLot.passport}
                      </span>
                    </div>
                    <h1 className="font-serif-luxury mt-1.5 text-xl font-bold text-white sm:text-2xl">
                      {activeLot.name} · {activeLot.weight}
                    </h1>
                    <p className="text-xs text-[#CBD9EE]">{activeLot.origin}</p>
                  </div>

                  {/* Live Audio & Speak Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMuted((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/70 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md hover:border-[#D4AF37]/60 transition-colors"
                    >
                      {muted ? (
                        <>
                          <VolumeX className="h-4 w-4 text-[#EA3943]" />
                          Unmute Host
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-[#16C784]" />
                          Host Audio On
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMicRequested((prev) => !prev);
                        setStatusNotice(
                          !micRequested
                            ? "Voice stage request sent to host — you will be able to speak live once accepted."
                            : "Voice request cancelled."
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold backdrop-blur-md transition-colors ${
                        micRequested
                          ? "border-[#16C784] bg-[#16C784]/20 text-[#16C784]"
                          : "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#071B38]"
                      }`}
                    >
                      {micRequested ? (
                        <>
                          <Mic className="h-4 w-4 animate-pulse" />
                          Mic Requested
                        </>
                      ) : (
                        <>
                          <MicOff className="h-4 w-4" />
                          Speak to Dealer
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Dealer's Desk Tray (Switch Between Stones Shown in This Live Show) */}
            <div className="rounded-2xl border border-white/10 bg-[#071B38] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  Showroom Desk Tray ({stream.lots.length} Active Lots)
                </p>
                <span className="text-xs text-[#8FA6C7]">Click a stone to inspect &amp; trade</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {stream.lots.map((lot, idx) => {
                  const selected = idx === activeLotIndex;
                  return (
                    <button
                      key={lot.id}
                      type="button"
                      onClick={() => selectLot(idx)}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                        selected
                          ? "border-[#D4AF37] bg-[#040F21]"
                          : "border-white/10 bg-[#040F21]/50 hover:border-white/25"
                      }`}
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={lot.image}
                          alt={lot.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="cgx-numeric text-[10px] font-bold text-[#E8CC6E]">
                            {lot.lotNumber}
                          </span>
                          {selected && (
                            <span className="rounded bg-[#16C784]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#16C784]">
                              On Desk
                            </span>
                          )}
                        </div>
                        <p className="truncate text-sm font-semibold text-white">{lot.name}</p>
                        <PriceDisplay
                          amountUsd={lotBidsUsd[lot.id] ?? lot.currentBidUsd}
                          className="text-xs text-[#B8D5F5]"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: Monopoly-Style Price Slider Trade Panel + Live Chat */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Live Trade Control Box */}
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#071B38] p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                    {tradeTab === "bid" ? "Current Highest Bid" : "Dealer Ask Price"}
                  </p>
                  <PriceDisplay
                    amountUsd={tradeTab === "bid" ? currentBidUsd : activeLot.askPriceUsd}
                    showSecondary
                    className="text-2xl text-[#E8CC6E]"
                    secondaryClassName="text-[#9BB2D1]"
                  />
                </div>
                <div className="inline-flex rounded-lg border border-white/10 bg-[#040F21] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTradeTab("bid")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      tradeTab === "bid" ? "bg-[#0B43A8] text-white" : "text-[#8FA6C7]"
                    }`}
                  >
                    Live Bid
                  </button>
                  <button
                    type="button"
                    onClick={() => setTradeTab("offer")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      tradeTab === "offer" ? "bg-[#087A60] text-white" : "text-[#8FA6C7]"
                    }`}
                  >
                    Direct Offer
                  </button>
                </div>
              </div>

              {tradeTab === "bid" ? (
                <div className="mt-4 space-y-3.5">
                  {/* Monopoly-Style Horizontal Bid Price Slider */}
                  <div className="rounded-xl border border-white/10 bg-[#040F21]/85 p-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                          Slide to Set Your Bid
                        </p>
                        <p className="cgx-numeric mt-0.5 text-lg font-bold text-white">
                          {formatPrice(targetBidUsd)}
                        </p>
                        <p className="cgx-numeric text-[10px] text-[#8FA6C7]">
                          ≈ {formatSecondary(targetBidUsd)}
                        </p>
                      </div>
                      <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2.5 py-0.5 cgx-numeric text-xs font-bold text-[#F6E299]">
                        +${clampedBidInc.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease bid"
                        onClick={() => setBidIncrementUsd((v) => Math.max(minBidInc, v - 50))}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#D4AF37] hover:text-[#E8CC6E]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <input
                        type="range"
                        aria-label="Adjust bid increment"
                        min={minBidInc}
                        max={maxBidInc}
                        step={50}
                        value={clampedBidInc}
                        onChange={(e) => setBidIncrementUsd(Number(e.target.value))}
                        className="cgx-trade-slider w-full"
                        style={{
                          background: `linear-gradient(to right, #2878DB 0%, #D4AF37 ${bidSliderPercent}%, rgba(255,255,255,0.14) ${bidSliderPercent}%, rgba(255,255,255,0.14) 100%)`,
                        }}
                      />

                      <button
                        type="button"
                        aria-label="Increase bid"
                        onClick={() => setBidIncrementUsd((v) => Math.min(maxBidInc, v + 50))}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#D4AF37] hover:text-[#E8CC6E]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex justify-between cgx-numeric text-[10px] text-[#7E96B8]">
                      <span>+${minBidInc}</span>
                      <span>+${maxBidInc.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Quick Jump Presets (sync straight with slider!) */}
                  <div className="grid grid-cols-3 gap-2">
                    {[250, 500, 1000].map((inc) => {
                      const active = clampedBidInc === inc;
                      return (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => setBidIncrementUsd(inc)}
                          className={`rounded-lg border py-1.5 cgx-numeric text-xs font-bold transition-colors ${
                            active
                              ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#F6E299]"
                              : "border-white/15 bg-[#040F21] text-white hover:border-[#D4AF37]/60 hover:text-[#E8CC6E]"
                          }`}
                        >
                          +${inc}
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    onClick={submitSliderBid}
                    className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] font-bold text-[#071B38] hover:opacity-95"
                  >
                    <Gavel className="h-4 w-4" />
                    Place Bid · {formatPrice(targetBidUsd)}
                  </Button>
                </div>
              ) : (
                <form onSubmit={submitDirectOffer} className="mt-4 space-y-3.5">
                  {/* Monopoly-Style Direct Negotiation Slider */}
                  <div className="rounded-xl border border-white/10 bg-[#040F21]/85 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9BB2D1]">
                          Slide to Negotiate Price
                        </p>
                        <p className="cgx-numeric mt-0.5 text-lg font-bold text-white">
                          {formatPrice(clampedOfferUsd)}
                        </p>
                        <p className="cgx-numeric text-[10px] text-[#8FA6C7]">
                          ≈ {formatSecondary(clampedOfferUsd)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${dealStrength.color}`}
                      >
                        {dealStrength.label}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease offer"
                        onClick={() => setOfferUsd((v) => Math.max(minOfferUsd, v - 100))}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#16C784] hover:text-[#16C784]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <input
                        type="range"
                        aria-label="Slide to negotiate direct offer price"
                        min={minOfferUsd}
                        max={maxOfferUsd}
                        step={50}
                        value={clampedOfferUsd}
                        onChange={(e) => setOfferUsd(Number(e.target.value))}
                        className="cgx-trade-slider w-full"
                        style={{
                          background: `linear-gradient(to right, #087A60 0%, #16C784 ${offerSliderPercent}%, rgba(255,255,255,0.14) ${offerSliderPercent}%, rgba(255,255,255,0.14) 100%)`,
                        }}
                      />

                      <button
                        type="button"
                        aria-label="Increase offer"
                        onClick={() => setOfferUsd((v) => Math.min(maxOfferUsd, v + 100))}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#16C784] hover:text-[#16C784]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex justify-between cgx-numeric text-[10px] text-[#7E96B8]">
                      <span>{formatPrice(minOfferUsd)}</span>
                      <span className="text-[#E8CC6E]">Ask: {formatPrice(activeLot.askPriceUsd)}</span>
                      <span>{formatPrice(maxOfferUsd)}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#087A60] font-semibold text-white hover:bg-[#06634D]"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                    Send Offer · {formatPrice(clampedOfferUsd)}
                  </Button>
                </form>
              )}

              {statusNotice && (
                <p className="mt-3 rounded-lg border border-[#16C784]/30 bg-[#16C784]/10 px-3 py-2 text-[11px] text-[#A7F3D0]">
                  {statusNotice}
                </p>
              )}
            </div>

            {/* Live Chat & Q&A Stream */}
            <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#071B38]">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-white">
                  Live Room Chat &amp; Q&amp;A
                </p>
              </div>

              <div className="max-h-72 flex-1 space-y-2.5 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      m.isHost
                        ? "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#FDF4D7]"
                        : m.isBid
                          ? "border border-[#16C784]/30 bg-[#16C784]/10 text-[#D1FAE5]"
                          : "bg-[#040F21]/75 text-[#CBD9EE]"
                    }`}
                  >
                    <span className="font-bold text-white">{m.sender}</span>{" "}
                    <span className="rounded bg-white/10 px-1 py-0.5 text-[9px] text-[#9BB2D1]">
                      {m.country}
                    </span>
                    <p className="mt-0.5">{m.text}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={sendChat}
                className="flex items-center gap-2 border-t border-white/10 bg-[#040F21] p-3"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask the dealer live..."
                  className="h-9 flex-1 rounded-lg border border-white/15 bg-[#071B38] px-3 text-xs text-white placeholder:text-[#7E96B8] focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send live chat message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37] text-[#071B38] hover:bg-[#E8CC6E] transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
