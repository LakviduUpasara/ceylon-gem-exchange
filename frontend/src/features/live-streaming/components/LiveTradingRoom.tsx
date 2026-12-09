"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  RotateCcw,
  Crown,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import { useAuth } from "@/hooks/useAuth";
import {
  apiRecordBid,
  apiRecordTradeOffer,
  apiUpdateTradeStatus,
} from "@/features/trading/api/trades.api";
import type { LiveDealerStream } from "@/features/live-streaming/data/live-streams";

interface ChatMessage {
  id: string;
  sender: string;
  country: string;
  text: string;
  isBid?: boolean;
  isHost?: boolean;
  isSystem?: boolean;
}

interface BidEntry {
  id: string;
  serverTradeId?: string;
  amountUsd: number;
  bidderName: string;
  bidderCountry: string;
  avatarInitials: string;
  avatarBg: string;
  isCurrentUser: boolean;
  placedAt: number;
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
    sender: "Elena Vance",
    country: "CH",
    text: "Placed verified bid on Lot #401 — GRS unheated report looks super clean!",
    isBid: true,
  },
];

export function LiveTradingRoom({ stream }: { stream: LiveDealerStream }) {
  const router = useRouter();
  const { isAuthenticated, user, accessToken } = useAuth();
  const { currency, meta, formatPrice, formatSecondary, convertFromUsd, convertToUsd } =
    useCurrency();
  const loginRedirectHref = `/login?next=${encodeURIComponent(`/auctions/${stream.id}`)}`;
  const currentUserFullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "Verified Member";
  const currentUserInitials = user
    ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() || "CG"
    : "CG";
  const [activeLotIndex, setActiveLotIndex] = useState(0);

  // Per-lot Bid History Stack (supports safe revert back to previous highest bidder)
  const [lotBidStacks, setLotBidStacks] = useState<Record<string, BidEntry[]>>(() =>
    Object.fromEntries(
      stream.lots.map((lot, idx) => [
        lot.id,
        [
          {
            id: `seed-${lot.id}`,
            amountUsd: lot.currentBidUsd,
            bidderName: idx === 0 ? "Elena Vance" : "Kenji Takahashi",
            bidderCountry: idx === 0 ? "Switzerland" : "Japan",
            avatarInitials: idx === 0 ? "EV" : "KT",
            avatarBg: idx === 0 ? "from-[#2563EB] to-[#1E3A8A]" : "from-[#059669] to-[#064E3B]",
            isCurrentUser: false,
            placedAt: 0,
          },
        ],
      ])
    )
  );
  const [muted, setMuted] = useState(false);
  const [micRequested, setMicRequested] = useState(false);
  const [tradeTab, setTradeTab] = useState<"bid" | "offer">("bid");

  // Stored in USD so switching between 16 currencies stays exact; text boxes sync 2-way in active currency
  const [bidTargetUsd, setBidTargetUsd] = useState(() => stream.lots[0].currentBidUsd + 500);
  const [bidTextOverride, setBidTextOverride] = useState<string | null>(null);

  const [offerUsd, setOfferUsd] = useState(() => Math.round(stream.lots[0].askPriceUsd * 0.92));
  const [offerTextOverride, setOfferTextOverride] = useState<string | null>(null);

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const activeLot = stream.lots[activeLotIndex] ?? stream.lots[0];
  const activeStack = lotBidStacks[activeLot.id] ?? [];
  const leadingBid = activeStack[activeStack.length - 1];
  const currentBidUsd = leadingBid?.amountUsd ?? activeLot.currentBidUsd;

  // User can revert their own leading bid anytime until another trader outbids them
  const canRevertTopBid = Boolean(leadingBid?.isCurrentUser) && activeStack.length > 1;

  // Dynamic Bid Slider Bounds — wide range (+25,000 or 2x current bid) AND expands automatically for any higher typed price!
  const minBidUsd = currentBidUsd + 100;
  const effectiveBidUsd = Math.max(minBidUsd, bidTargetUsd);
  const dynamicBidMaxUsd = Math.max(currentBidUsd * 2, currentBidUsd + 25000, effectiveBidUsd);
  const bidSliderPercent = Math.min(
    100,
    Math.max(0, ((effectiveBidUsd - minBidUsd) / Math.max(1, dynamicBidMaxUsd - minBidUsd)) * 100)
  );
  const bidDiffUsd = Math.max(0, effectiveBidUsd - currentBidUsd);
  const displayedBidText = bidTextOverride ?? String(convertFromUsd(effectiveBidUsd, currency));
  const isBidTextValid =
    bidTextOverride === null ||
    (bidTextOverride.trim() !== "" &&
      Number.isFinite(Number(bidTextOverride)) &&
      convertToUsd(Number(bidTextOverride), currency) >= minBidUsd);

  // Dynamic Direct Offer Slider Bounds
  const minOfferSliderUsd = Math.round((activeLot.askPriceUsd * 0.5) / 50) * 50;
  const effectiveOfferUsd = Math.max(1, offerUsd);
  const dynamicOfferMaxUsd = Math.max(
    Math.round((activeLot.askPriceUsd * 1.5) / 50) * 50,
    effectiveOfferUsd
  );
  const offerSliderPercent = Math.min(
    100,
    Math.max(
      0,
      ((effectiveOfferUsd - minOfferSliderUsd) /
        Math.max(1, dynamicOfferMaxUsd - minOfferSliderUsd)) *
        100
    )
  );
  const displayedOfferText =
    offerTextOverride ?? String(convertFromUsd(effectiveOfferUsd, currency));
  const offerRatio = effectiveOfferUsd / activeLot.askPriceUsd;

  const dealStrength =
    offerRatio >= 1
      ? { label: "Ask / Above Ask", color: "text-[#E8CC6E] bg-[#D4AF37]/15 border-[#D4AF37]/40" }
      : offerRatio >= 0.9
        ? { label: "Strong Offer", color: "text-[#16C784] bg-[#16C784]/15 border-[#16C784]/40" }
        : offerRatio >= 0.78
          ? {
              label: "Fair Negotiation",
              color: "text-[#93C5FD] bg-[#2878DB]/20 border-[#2878DB]/40",
            }
          : { label: "Low Offer", color: "text-[#FCD34D] bg-[#F59E0B]/15 border-[#F59E0B]/35" };

  const selectLot = (idx: number) => {
    setActiveLotIndex(idx);
    const chosen = stream.lots[idx];
    if (chosen) {
      const stack = lotBidStacks[chosen.id] ?? [];
      const lotCurrent = stack[stack.length - 1]?.amountUsd ?? chosen.currentBidUsd;
      setBidTargetUsd(lotCurrent + 500);
      setBidTextOverride(null);
      setOfferUsd(Math.round((chosen.askPriceUsd * 0.92) / 50) * 50);
      setOfferTextOverride(null);
    }
  };

  const handleBidTextChange = (raw: string) => {
    setBidTextOverride(raw);
    const parsed = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(parsed) && parsed > 0) {
      const asUsd = Math.round(convertToUsd(parsed, currency) * 10000) / 10000;
      setBidTargetUsd(asUsd);
    }
  };

  const handleOfferTextChange = (raw: string) => {
    setOfferTextOverride(raw);
    const parsed = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(parsed) && parsed > 0) {
      const asUsd = Math.round(convertToUsd(parsed, currency) * 10000) / 10000;
      setOfferUsd(asUsd);
    }
  };

  const submitSliderBid = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!isAuthenticated || !user || !accessToken) {
      router.push(loginRedirectHref);
      return;
    }
    if (!isBidTextValid) return;

    const localId = `bid-${Date.now()}`;
    const newEntry: BidEntry = {
      id: localId,
      amountUsd: effectiveBidUsd,
      bidderName: `${currentUserFullName} (You)`,
      bidderCountry: user.countryCode,
      avatarInitials: currentUserInitials,
      avatarBg: "from-[#D4AF37] to-[#92400E]",
      isCurrentUser: true,
      placedAt: Date.now(),
    };

    setLotBidStacks((prev) => ({
      ...prev,
      [activeLot.id]: [...(prev[activeLot.id] ?? []), newEntry],
    }));

    setMessages((prev) => [
      ...prev,
      {
        id: `chat-${Date.now()}`,
        sender: `${currentUserFullName} (You)`,
        country: currency,
        text: `Placed bid ${formatPrice(effectiveBidUsd)} (+$${bidDiffUsd.toLocaleString()}) on ${activeLot.lotNumber}`,
        isBid: true,
      },
    ]);
    setStatusNotice(
      `Leading bid placed at ${formatPrice(effectiveBidUsd)} and saved to My Trades & Bids.`
    );
    setBidTargetUsd(effectiveBidUsd + 500);
    setBidTextOverride(null);

    try {
      const saved = await apiRecordBid(
        {
          gemId: activeLot.id,
          gemName: activeLot.name,
          gemWeight: activeLot.weight,
          gemImage: activeLot.image,
          passportId: activeLot.passport,
          dealerSlug: stream.shopSlug,
          dealerName: stream.shopName,
          askPriceUsd: activeLot.askPriceUsd,
          amountUsd: effectiveBidUsd,
          streamId: stream.id,
        },
        accessToken
      );
      setLotBidStacks((prev) => ({
        ...prev,
        [activeLot.id]: (prev[activeLot.id] ?? []).map((b) =>
          b.id === localId ? { ...b, serverTradeId: saved.id } : b
        ),
      }));
    } catch (err) {
      setStatusNotice(
        err instanceof Error
          ? `Could not sync bid to server: ${err.message}. Please sign in again if your session expired.`
          : "Could not sync bid to server."
      );
    }
  };

  const revertMyLastBid = () => {
    if (!isAuthenticated || !canRevertTopBid) return;
    const revertedEntry = activeStack[activeStack.length - 1];
    const previousStack = activeStack.slice(0, -1);
    const restoredLead = previousStack[previousStack.length - 1];

    setLotBidStacks((prev) => ({
      ...prev,
      [activeLot.id]: previousStack,
    }));

    if (revertedEntry?.serverTradeId && accessToken) {
      void apiUpdateTradeStatus(revertedEntry.serverTradeId, "revert_bid", accessToken).catch(
        () => undefined
      );
    }

    if (restoredLead) {
      setBidTargetUsd(restoredLead.amountUsd + 500);
      setBidTextOverride(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `revert-${Date.now()}`,
          sender: "Exchange System",
          country: "AUDIT",
          text: `${currentUserFullName} reverted their leading bid — restored previous leader: ${restoredLead.bidderName} (${formatPrice(restoredLead.amountUsd)}).`,
          isSystem: true,
        },
      ]);
      setStatusNotice(
        `Bid reverted. Restored previous leader: ${restoredLead.bidderName} at ${formatPrice(restoredLead.amountUsd)}.`
      );
    }
  };

  const submitDirectOffer = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user || !accessToken) {
      router.push(loginRedirectHref);
      return;
    }
    if (effectiveOfferUsd <= 0) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `offer-${Date.now()}`,
        sender: `${currentUserFullName} (Offer)`,
        country: currency,
        text: `Proposed ${formatPrice(effectiveOfferUsd)} (${dealStrength.label}) for ${activeLot.name}`,
        isBid: true,
      },
    ]);
    setStatusNotice(
      `Direct offer of ${formatPrice(effectiveOfferUsd)} sent to ${stream.shopName} and saved in My Trades & Bids.`
    );
    setOfferTextOverride(null);

    try {
      await apiRecordTradeOffer(
        {
          gemId: activeLot.id,
          gemName: activeLot.name,
          gemWeight: activeLot.weight,
          gemImage: activeLot.image,
          passportId: activeLot.passport,
          dealerSlug: stream.shopSlug,
          dealerName: stream.shopName,
          askPriceUsd: activeLot.askPriceUsd,
          amountUsd: effectiveOfferUsd,
          note: `Live Room Offer (${dealStrength.label})`,
          streamId: stream.id,
        },
        accessToken
      );
    } catch (err) {
      setStatusNotice(
        err instanceof Error
          ? `Could not sync direct offer to server: ${err.message}.`
          : "Could not sync direct offer to server."
      );
    }
  };

  const sendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      router.push(loginRedirectHref);
      return;
    }
    const text = chatInput.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: currentUserFullName,
        country: user.countryCode,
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
                        if (!isAuthenticated) {
                          router.push(loginRedirectHref);
                          return;
                        }
                        setMicRequested((prev) => !prev);
                        setStatusNotice(
                          !micRequested
                            ? "Voice stage request sent to host — you will be able to speak live once accepted."
                            : "Voice request cancelled."
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold backdrop-blur-md transition-colors ${
                        !isAuthenticated
                          ? "border-white/20 bg-black/70 text-[#CBD9EE] hover:border-[#D4AF37]/60 hover:text-[#F6E299]"
                          : micRequested
                            ? "border-[#16C784] bg-[#16C784]/20 text-[#16C784]"
                            : "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#071B38]"
                      }`}
                    >
                      {!isAuthenticated ? (
                        <>
                          <Lock className="h-3.5 w-3.5 text-[#E8CC6E]" />
                          Sign In to Speak
                        </>
                      ) : micRequested ? (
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

            {/* Dealer's Desk Tray */}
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
                  const stack = lotBidStacks[lot.id] ?? [];
                  const lotPrice = stack[stack.length - 1]?.amountUsd ?? lot.currentBidUsd;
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
                        <PriceDisplay amountUsd={lotPrice} className="text-xs text-[#B8D5F5]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: Unlimited Slider + Direct Price Text Box + Leading Bidder + Safe Revert */}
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

              {/* Leading Trader Profile Row (Photo/Avatar + Name + Safe Grace-Window Revert Button) */}
              {tradeTab === "bid" && leadingBid && (
                <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#040F21]/80 px-3 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${leadingBid.avatarBg} text-xs font-bold text-white ring-2 ring-[#D4AF37]/60`}
                    >
                      {leadingBid.avatarInitials}
                      <Crown className="absolute -top-1.5 -right-1 h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        {leadingBid.bidderName}
                      </p>
                      <p className="text-[10px] text-[#9BB2D1]">
                        Leading Trader · {leadingBid.bidderCountry}
                      </p>
                    </div>
                  </div>

                  {canRevertTopBid ? (
                    <button
                      type="button"
                      onClick={revertMyLastBid}
                      title="Revert your bid before another trader bids"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#EA3943]/45 bg-[#EA3943]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#FF9AA0] hover:bg-[#EA3943] hover:text-white transition-colors"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Revert Bid
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-full border border-[#16C784]/35 bg-[#16C784]/15 px-2 py-0.5 text-[10px] font-semibold text-[#16C784]">
                      Verified
                    </span>
                  )}
                </div>
              )}

              {!isAuthenticated ? (
                <div className="mt-4 rounded-xl border border-[#D4AF37]/35 bg-[#040F21]/90 p-5 text-center space-y-3.5">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#E8CC6E]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      Sign In Required for Live Trading
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#9BB2D1]">
                      Guests can watch the live gemstone stream and prices. Sign in to place live
                      bids, send direct offers, or speak with the dealer.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Link href={loginRedirectHref} className="block">
                      <Button
                        type="button"
                        className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] font-bold text-[#071B38] hover:opacity-95"
                      >
                        <Lock className="h-4 w-4" />
                        Sign In to Bid &amp; Trade Live
                      </Button>
                    </Link>
                    <Link
                      href={`/register?next=${encodeURIComponent(`/auctions/${stream.id}`)}`}
                      className="block"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
                      >
                        Create Free Account
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : tradeTab === "bid" ? (
                <form onSubmit={submitSliderBid} className="mt-4 space-y-3.5">
                  {/* Direct Price Input Box + Wide Expandable Slider */}
                  <div className="rounded-xl border border-white/10 bg-[#040F21]/85 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="live-bid-price-input"
                        className="text-[10px] font-semibold uppercase tracking-wider text-[#9BB2D1]"
                      >
                        Enter or Slide Bid ({currency})
                      </label>
                      <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2 py-0.5 cgx-numeric text-[11px] font-bold text-[#F6E299]">
                        +${bidDiffUsd.toLocaleString()}
                      </span>
                    </div>

                    {/* Direct Price Text Box (auto-clears on focus/click for instant typing) */}
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 cgx-numeric text-sm font-bold text-[#E8CC6E]">
                        {meta.symbol}
                      </span>
                      <input
                        id="live-bid-price-input"
                        type="number"
                        min={1}
                        step="any"
                        value={displayedBidText}
                        onFocus={() => setBidTextOverride("")}
                        onChange={(e) => handleBidTextChange(e.target.value)}
                        onBlur={() => {
                          if (!bidTextOverride || bidTextOverride.trim() === "") {
                            setBidTextOverride(null);
                          }
                        }}
                        placeholder={String(convertFromUsd(effectiveBidUsd, currency))}
                        className="h-11 w-full rounded-lg border border-white/20 bg-[#071B38] pl-11 pr-3 cgx-numeric text-base font-bold text-white placeholder:text-[#7E96B8] focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[11px]">
                      <span suppressHydrationWarning className="cgx-numeric text-[#8FA6C7]">
                        ≈ {formatSecondary(effectiveBidUsd)}
                      </span>
                      {!isBidTextValid && (
                        <span className="text-[#FF8A90] font-medium">
                          Min: {formatPrice(minBidUsd)}
                        </span>
                      )}
                    </div>

                    {/* Wide Expandable Monopoly Slider */}
                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease bid"
                        onClick={() => {
                          setBidTextOverride(null);
                          setBidTargetUsd((v) => Math.max(minBidUsd, v - 100));
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#D4AF37] hover:text-[#E8CC6E]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <input
                        type="range"
                        aria-label="Slide to adjust bid price"
                        min={minBidUsd}
                        max={dynamicBidMaxUsd}
                        step={100}
                        value={effectiveBidUsd}
                        onChange={(e) => {
                          setBidTextOverride(null);
                          setBidTargetUsd(Number(e.target.value));
                        }}
                        className="cgx-trade-slider w-full"
                        style={{
                          background: `linear-gradient(to right, #2878DB 0%, #D4AF37 ${bidSliderPercent}%, rgba(255,255,255,0.14) ${bidSliderPercent}%, rgba(255,255,255,0.14) 100%)`,
                        }}
                      />

                      <button
                        type="button"
                        aria-label="Increase bid"
                        onClick={() => {
                          setBidTextOverride(null);
                          setBidTargetUsd((v) => Math.max(minBidUsd, v) + 500);
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#D4AF37] hover:text-[#E8CC6E]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex justify-between cgx-numeric text-[10px] text-[#7E96B8]">
                      <span>{formatPrice(minBidUsd)}</span>
                      <span>{formatPrice(dynamicBidMaxUsd)}+</span>
                    </div>
                  </div>

                  {/* Quick Add Presets */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {[250, 500, 1000, 5000].map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() => {
                          setBidTextOverride(null);
                          setBidTargetUsd(currentBidUsd + inc);
                        }}
                        className="rounded-lg border border-white/15 bg-[#040F21] py-1.5 cgx-numeric text-[11px] font-bold text-white hover:border-[#D4AF37] hover:text-[#E8CC6E] transition-colors"
                      >
                        +${inc >= 1000 ? `${inc / 1000}k` : inc}
                      </button>
                    ))}
                  </div>

                  {isAuthenticated ? (
                    <Button
                      type="submit"
                      disabled={!isBidTextValid}
                      className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] font-bold text-[#071B38] hover:opacity-95 disabled:opacity-50"
                    >
                      <Gavel className="h-4 w-4" />
                      Place Bid · {formatPrice(effectiveBidUsd)}
                    </Button>
                  ) : (
                    <Link href={loginRedirectHref} className="block">
                      <Button
                        type="button"
                        className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] font-bold text-[#071B38] hover:opacity-95"
                      >
                        <Lock className="h-4 w-4" />
                        Sign In to Place Live Bid
                      </Button>
                    </Link>
                  )}
                </form>
              ) : (
                <form onSubmit={submitDirectOffer} className="mt-4 space-y-3.5">
                  {/* Direct Offer Text Box + Unlimited Negotiation Slider */}
                  <div className="rounded-xl border border-white/10 bg-[#040F21]/85 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="direct-offer-price-input"
                        className="text-[10px] font-semibold uppercase tracking-wider text-[#9BB2D1]"
                      >
                        Enter or Slide Offer ({currency})
                      </label>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${dealStrength.color}`}
                      >
                        {dealStrength.label}
                      </span>
                    </div>

                    {/* Direct Price Text Box (auto-clears on focus/click for instant typing) */}
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 cgx-numeric text-sm font-bold text-[#16C784]">
                        {meta.symbol}
                      </span>
                      <input
                        id="direct-offer-price-input"
                        type="number"
                        min={1}
                        step="any"
                        value={displayedOfferText}
                        onFocus={() => setOfferTextOverride("")}
                        onChange={(e) => handleOfferTextChange(e.target.value)}
                        onBlur={() => {
                          if (!offerTextOverride || offerTextOverride.trim() === "") {
                            setOfferTextOverride(null);
                          }
                        }}
                        placeholder={String(convertFromUsd(effectiveOfferUsd, currency))}
                        className="h-11 w-full rounded-lg border border-white/20 bg-[#071B38] pl-11 pr-3 cgx-numeric text-base font-bold text-white placeholder:text-[#7E96B8] focus:border-[#16C784] focus:outline-none focus:ring-2 focus:ring-[#16C784]/25"
                      />
                    </div>

                    <p
                      suppressHydrationWarning
                      className="mt-1.5 cgx-numeric text-[11px] text-[#8FA6C7]"
                    >
                      ≈ {formatSecondary(effectiveOfferUsd)}
                    </p>

                    {/* Wide Negotiation Slider (Below Ask or Above Ask!) */}
                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease offer"
                        onClick={() => {
                          setOfferTextOverride(null);
                          setOfferUsd((v) => Math.max(50, v - 250));
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#16C784] hover:text-[#16C784]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <input
                        type="range"
                        aria-label="Slide to negotiate direct offer price"
                        min={minOfferSliderUsd}
                        max={dynamicOfferMaxUsd}
                        step={100}
                        value={Math.min(
                          dynamicOfferMaxUsd,
                          Math.max(minOfferSliderUsd, effectiveOfferUsd)
                        )}
                        onChange={(e) => {
                          setOfferTextOverride(null);
                          setOfferUsd(Number(e.target.value));
                        }}
                        className="cgx-trade-slider w-full"
                        style={{
                          background: `linear-gradient(to right, #087A60 0%, #16C784 ${offerSliderPercent}%, rgba(255,255,255,0.14) ${offerSliderPercent}%, rgba(255,255,255,0.14) 100%)`,
                        }}
                      />

                      <button
                        type="button"
                        aria-label="Increase offer"
                        onClick={() => {
                          setOfferTextOverride(null);
                          setOfferUsd((v) => v + 250);
                        }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#071B38] text-white hover:border-[#16C784] hover:text-[#16C784]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex justify-between cgx-numeric text-[10px] text-[#7E96B8]">
                      <span>{formatPrice(minOfferSliderUsd)}</span>
                      <span className="text-[#E8CC6E]">
                        Ask: {formatPrice(activeLot.askPriceUsd)}
                      </span>
                      <span>{formatPrice(dynamicOfferMaxUsd)}+</span>
                    </div>
                  </div>

                  {isAuthenticated ? (
                    <Button
                      type="submit"
                      className="w-full bg-[#087A60] font-semibold text-white hover:bg-[#06634D]"
                    >
                      <ArrowLeftRight className="h-4 w-4" />
                      Send Offer · {formatPrice(effectiveOfferUsd)}
                    </Button>
                  ) : (
                    <Link href={loginRedirectHref} className="block">
                      <Button
                        type="button"
                        className="w-full bg-[#087A60] font-semibold text-white hover:bg-[#06634D]"
                      >
                        <Lock className="h-4 w-4" />
                        Sign In to Send Direct Offer
                      </Button>
                    </Link>
                  )}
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
                        : m.isSystem
                          ? "border border-[#EA3943]/30 bg-[#EA3943]/10 text-[#FECACA]"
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

              {isAuthenticated ? (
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
              ) : (
                <div className="border-t border-white/10 bg-[#040F21] p-3">
                  <Link
                    href={loginRedirectHref}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-xs font-bold text-[#F6E299] hover:bg-[#D4AF37] hover:text-[#071B38] transition-colors"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Sign In to Join Live Chat &amp; Q&amp;A
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
