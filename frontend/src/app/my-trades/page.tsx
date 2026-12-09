"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Gavel,
  ArrowLeftRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  RotateCcw,
  Truck,
  QrCode,
  Radio,
  Sparkles,
  Loader2,
  RefreshCw,
  MapPin,
  AlertCircle,
  ExternalLink,
  XCircle,
  LogIn,
  History,
  Send,
} from "lucide-react";
import type { MyTradesResponsePayload, UserTradeRecord } from "@cgx/shared";
import { PublicHeader } from "@/components/layout/header/PublicHeader";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useCurrency } from "@/hooks/useCurrency";
import { apiGetMyTrades, apiUpdateTradeStatus } from "@/features/trading/api/trades.api";

type TradesTab = "all" | "bids" | "offers" | "countered" | "accepted";

interface GemTradeGroup {
  gemId: string;
  latest: UserTradeRecord;
  history: UserTradeRecord[];
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getStatusBadge(record: UserTradeRecord): { label: string; className: string } {
  switch (record.status) {
    case "leading":
      return {
        label: "Leading Bid",
        className: "border-[#16C784]/40 bg-[#ECFDF5] text-[#087A60]",
      };
    case "outbid":
      return {
        label: "Superseded / Outbid",
        className: "border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309]",
      };
    case "reverted":
      return {
        label: "Bid Reverted",
        className: "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]",
      };
    case "pending_seller":
      return {
        label: "Awaiting Dealer Reply",
        className: "border-[#2878DB]/35 bg-[#EFF6FF] text-[#0B43A8]",
      };
    case "countered":
      return {
        label: "Dealer Sent Counter-Offer!",
        className: "border-[#D4AF37] bg-[#FEF7E0] text-[#8A6100]",
      };
    case "accepted":
      return {
        label: "Accepted Trade · Ready for Escrow",
        className: "border-[#16C784]/45 bg-[#ECFDF5] text-[#065F46]",
      };
    case "escrow_paid":
      return {
        label: "Escrow Paid · Dispatch Queued",
        className: "border-[#071B38]/20 bg-[#071B38] text-[#E8CC6E]",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        className: "border-[#EA3943]/30 bg-[#FEF2F2] text-[#B42318]",
      };
  }
}

function MyTradesContent() {
  const router = useRouter();
  const { user, accessToken, logout } = useAuth();
  const { currency, meta, formatPrice, convertFromUsd, convertToUsd } = useCurrency();

  const [tab, setTab] = useState<TradesTab>("all");
  const [data, setData] = useState<MyTradesResponsePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Inline buyer counter-back state per tradeId
  const [counterOpenId, setCounterOpenId] = useState<string | null>(null);
  const [counterInput, setCounterInput] = useState("");

  const refreshTrades = useCallback(async () => {
    if (!accessToken) return;
    setError(null);
    setSessionExpired(false);
    setLoading(true);
    try {
      const payload = await apiGetMyTrades(accessToken);
      setData(payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not load your trades and bids.";
      if (msg.toLowerCase().includes("authentication")) {
        setSessionExpired(true);
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;

    apiGetMyTrades(accessToken)
      .then((payload) => {
        if (!cancelled) {
          setData(payload);
          setError(null);
          setSessionExpired(false);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : "Could not load your trades and bids.";
          if (msg.toLowerCase().includes("authentication")) {
            setSessionExpired(true);
          }
          setError(msg);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const trades = useMemo(() => data?.trades ?? [], [data]);
  const summary = data?.summary ?? {
    totalRecords: 0,
    activeBids: 0,
    pendingOffers: 0,
    acceptedTrades: 0,
    escrowPaidOrders: 0,
    totalCommittedUsd: 0,
  };

  const counteredCount = useMemo(
    () => trades.filter((t) => t.status === "countered").length,
    [trades]
  );

  const filteredTrades = useMemo(() => {
    if (tab === "bids") return trades.filter((t) => t.kind === "bid");
    if (tab === "offers") return trades.filter((t) => t.kind === "offer");
    if (tab === "countered") return trades.filter((t) => t.status === "countered");
    if (tab === "accepted") {
      return trades.filter((t) => t.status === "accepted" || t.status === "escrow_paid");
    }
    return trades;
  }, [trades, tab]);

  // Group records GEM-BY-GEM so every stone shows its own unified card + bid/counter-offer price history
  const gemGroups = useMemo<GemTradeGroup[]>(() => {
    const map = new Map<string, UserTradeRecord[]>();
    for (const record of filteredTrades) {
      const existing = map.get(record.gemId);
      if (existing) {
        existing.push(record);
      } else {
        map.set(record.gemId, [record]);
      }
    }
    return Array.from(map.entries()).map(([gemId, list]) => ({
      gemId,
      latest: list[0],
      history: list,
    }));
  }, [filteredTrades]);

  const handleAction = async (
    tradeId: string,
    action:
      | "revert_bid"
      | "accept_trade"
      | "confirm_escrow"
      | "cancel"
      | "dealer_counter"
      | "buyer_counter"
      | "accept_counter",
    successMsg: string,
    options?: { counterAmountUsd?: number; counterNote?: string }
  ) => {
    if (!accessToken) return;
    setBusyId(tradeId);
    setError(null);
    setNotice(null);
    try {
      await apiUpdateTradeStatus(tradeId, action, accessToken, options);
      setCounterOpenId(null);
      setCounterInput("");
      await refreshTrades();
      setNotice(successMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Action failed. Please try again.";
      if (msg.toLowerCase().includes("authentication")) {
        setSessionExpired(true);
      }
      setError(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleBuyerCounterSubmit = async (e: FormEvent, record: UserTradeRecord) => {
    e.preventDefault();
    const parsed = Number(counterInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Please enter a valid counter-offer amount.");
      return;
    }
    const asUsd = Math.round(convertToUsd(parsed, currency) * 10000) / 10000;
    await handleAction(
      record.id,
      "buyer_counter",
      `Sent your revised counter-offer of ${formatPrice(asUsd)} on ${record.gemName}!`,
      { counterAmountUsd: asUsd }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#071B38]">
      <PublicHeader />

      {/* Top Exchange Activity Header */}
      <section className="border-b border-[#D4AF37]/25 bg-gradient-to-r from-[#040F21] via-[#071B38] to-[#0B2A5B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8CC6E]">
                Verified Exchange Ledger · {user?.firstName} {user?.lastName}
              </p>
              <h1 className="font-serif-luxury mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                My Bids, Return Counter-Offers &amp; Accepted Trades
              </h1>
              <p className="mt-1 text-xs text-[#CBD9EE] sm:text-sm">
                View each gemstone you bid on, your exact bid/offer price, any dealer counter-offer
                price returned to you, and accepted escrow trades — organized stone by stone.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refreshTrades()}
                disabled={loading}
                className="border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Link href="/marketplace">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38] hover:opacity-95"
                >
                  Browse Gem Vault
                </Button>
              </Link>
              <Link href="/auctions">
                <Button
                  size="sm"
                  className="bg-[#0B43A8] text-xs font-bold text-white hover:bg-[#2878DB]"
                >
                  <Radio className="h-3.5 w-3.5 text-[#FF8A90]" />
                  Live Auctions
                </Button>
              </Link>
            </div>
          </div>

          {/* 4 Real Live Summary Cards */}
          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setTab("bids")}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left backdrop-blur hover:border-[#D4AF37]/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#B8D5F5]">Active Bids</span>
                <Gavel className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.activeBids}
              </p>
              <p className="mt-0.5 text-[11px] text-[#9BB4D8]">Live &amp; auction bids placed</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("countered")}
              className={`rounded-2xl border p-4 text-left backdrop-blur transition-colors ${
                counteredCount > 0
                  ? "border-[#D4AF37] bg-[#D4AF37]/15"
                  : "border-white/10 bg-white/[0.06] hover:border-[#D4AF37]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#F6E299]">
                  Return Counter-Offers
                </span>
                <ArrowLeftRight className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {counteredCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#CBD9EE]">
                Dealer prices returned to you
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab("accepted")}
              className="rounded-2xl border border-[#16C784]/35 bg-[#16C784]/10 p-4 text-left backdrop-blur hover:border-[#16C784] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#A7F3D0]">Accepted Trades</span>
                <CheckCircle2 className="h-4 w-4 text-[#16C784]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.acceptedTrades}
              </p>
              <p className="mt-0.5 text-[11px] text-[#A7F3D0]">Ready for Escrow checkout</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("accepted")}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left backdrop-blur hover:border-[#D4AF37]/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#B8D5F5]">Escrow Paid</span>
                <Truck className="h-4 w-4 text-[#E8CC6E]" />
              </div>
              <p className="cgx-numeric mt-2 text-2xl font-extrabold text-white">
                {summary.escrowPaidOrders}
              </p>
              <p className="mt-0.5 text-[11px] text-[#9BB4D8]">Insured courier dispatch</p>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Session Expired Recovery Banner (if browser still had an old 1-hour token) */}
        {sessionExpired && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#EA3943]/40 bg-[#FEF2F2] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EA3943]" />
              <div>
                <p className="text-xs font-bold text-[#991B1B]">
                  Your previous login session expired — please sign in once to refresh your 7-day
                  CGX session
                </p>
                <p className="mt-0.5 text-[11px] text-[#B42318]">
                  Once signed in again, your session stays active for 7 full days and all bids &amp;
                  trades sync automatically.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                logout();
                router.push("/login?next=/my-trades");
              }}
              className="shrink-0 bg-[#EA3943] text-xs font-bold text-white hover:bg-[#B42318]"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In Again
            </Button>
          </div>
        )}

        {/* Address Reminder Banner if user skipped onboarding */}
        {user && !user.onboardingCompleted && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/45 bg-[#FFFDF5] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B48A1E]" />
              <div>
                <p className="text-xs font-bold text-[#071B38]">
                  Add your shipping address &amp; phone number before courier dispatch
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  Required to release insured Brinks / Malca-Amit delivery for accepted trades.
                </p>
              </div>
            </div>
            <Link href="/settings" className="shrink-0">
              <Button size="sm" className="bg-[#071B38] text-xs font-bold text-white">
                Set Up Address &amp; Phone
              </Button>
            </Link>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE5F2] bg-white p-2 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Gemstones", count: trades.length },
                {
                  id: "bids",
                  label: "My Bids",
                  count: trades.filter((t) => t.kind === "bid").length,
                },
                {
                  id: "offers",
                  label: "Sent Offers",
                  count: trades.filter((t) => t.kind === "offer").length,
                },
                {
                  id: "countered",
                  label: "Dealer Counter-Offers",
                  count: counteredCount,
                },
                {
                  id: "accepted",
                  label: "Accepted Trades & Escrow",
                  count: trades.filter(
                    (t) => t.status === "accepted" || t.status === "escrow_paid"
                  ).length,
                },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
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
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          {summary.totalCommittedUsd > 0 && (
            <div className="px-3 text-right">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Active Trade Volume:{" "}
              </span>
              <PriceDisplay
                amountUsd={summary.totalCommittedUsd}
                className="inline text-xs font-extrabold text-[#071B38]"
              />
            </div>
          )}
        </div>

        {error && !sessionExpired && (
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

        {/* Gem-by-Gem Negotiation Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCE5F2] bg-white py-20 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#0B43A8]" />
            <p className="mt-3 text-xs font-semibold text-[#64748B]">
              Loading your gemstones, bid prices &amp; dealer return offers...
            </p>
          </div>
        ) : gemGroups.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE5F2] bg-white px-6 py-16 text-center shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#071B38]/8 text-[#0B43A8]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="font-serif-luxury mt-4 text-xl font-bold text-[#071B38]">
              {tab === "bids"
                ? "No Gemstone Bids Placed Yet"
                : tab === "offers"
                  ? "No Direct Trade Offers Sent Yet"
                  : tab === "countered"
                    ? "No Dealer Counter-Offers Returned Yet"
                    : tab === "accepted"
                      ? "No Accepted Trades Yet"
                      : "Your Gemstone Trading Ledger is Ready"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B]">
              Inspect any certified Sri Lankan gemstone in our Marketplace or join a Live Dealer
              Auction Room to place a bid, send a trade offer, or Buy Now — each gemstone will
              appear here with your bid price and any dealer counter-offer price.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/marketplace">
                <Button className="bg-[#071B38] text-xs font-bold text-white hover:bg-[#0B43A8]">
                  Inspect Gemstones in Marketplace
                </Button>
              </Link>
              <Link href="/auctions">
                <Button
                  variant="outline"
                  className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                >
                  Enter Live Trading Rooms
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {gemGroups.map(({ gemId, latest, history }) => {
              const badge = getStatusBadge(latest);
              const isBusy = busyId === latest.id;
              const isCountered = latest.status === "countered" && latest.counterOfferUsd !== null;
              const isAcceptedOrPaid =
                latest.status === "accepted" || latest.status === "escrow_paid";
              const isNegotiable =
                latest.status === "pending_seller" ||
                latest.status === "leading" ||
                latest.status === "countered";

              return (
                <article
                  key={gemId}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-all ${
                    isCountered
                      ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/20"
                      : isAcceptedOrPaid
                        ? "border-[#16C784]/50"
                        : "border-[#DCE5F2]"
                  }`}
                >
                  {/* Top Gem Header Row */}
                  <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4 min-w-0">
                      <Link
                        href={`/marketplace/${latest.gemId}`}
                        className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F2] bg-[#040F21]"
                      >
                        <Image
                          src={latest.gemImage}
                          alt={latest.gemName}
                          fill
                          className="object-cover"
                          sizes="112px"
                        />
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 cgx-numeric text-[10px] font-bold text-[#E8CC6E]">
                          {latest.gemWeight}
                        </span>
                      </Link>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                          <span className="rounded bg-[#F1F5FA] px-2 py-0.5 text-[10px] font-bold uppercase text-[#475569]">
                            {latest.kind === "bid"
                              ? "Live / Auction Bid"
                              : latest.kind === "buy_now"
                                ? "Buy Now Escrow"
                                : "Direct Trade Offer"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                            <Clock className="h-3 w-3" />
                            Updated {formatTimestamp(latest.updatedAt)}
                          </span>
                        </div>

                        <Link
                          href={`/marketplace/${latest.gemId}`}
                          className="font-serif-luxury block truncate text-xl font-bold text-[#071B38] hover:text-[#0B43A8]"
                        >
                          {latest.gemName}
                        </Link>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                          <Link
                            href={`/dealers/${latest.dealerSlug}`}
                            className="font-semibold text-[#0B43A8] hover:underline"
                          >
                            Dealer: {latest.dealerName}
                          </Link>
                          <span className="inline-flex items-center gap-1 cgx-numeric">
                            <QrCode className="h-3.5 w-3.5 text-[#D4AF37]" />
                            {latest.passportId}
                          </span>
                          <span className="cgx-numeric text-[11px] text-[#94A3B8]">
                            Ref: {latest.id}
                          </span>
                        </div>

                        {latest.note && (
                          <p className="rounded-lg bg-[#F8FAFD] px-3 py-1.5 text-xs text-[#334155] border border-[#EDF1F7]">
                            {latest.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Gem Links */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {latest.streamId && (
                        <Link href={`/auctions/${latest.streamId}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-[#EA3943]/35 bg-[#FEF2F2] text-xs font-bold text-[#B42318] hover:bg-[#EA3943] hover:text-white"
                          >
                            <Radio className="h-3.5 w-3.5" />
                            Live Room
                          </Button>
                        </Link>
                      )}
                      <Link href={`/marketplace/${latest.gemId}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-[#CBD5E1] text-xs font-semibold text-[#071B38]"
                        >
                          Inspect Gem
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* 3-Column Gem-by-Gem Price Comparison Strip */}
                  <div className="grid grid-cols-1 gap-3 border-t border-[#EDF1F7] bg-[#F8FAFD] px-5 py-4 sm:grid-cols-3">
                    {/* Col 1: Dealer Asking Price */}
                    <div className="rounded-xl border border-[#E2E8F2] bg-white p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        Dealer Asking Price
                      </p>
                      <PriceDisplay
                        amountUsd={latest.askPriceUsd}
                        showSecondary
                        className="mt-1 text-lg text-[#475569]"
                        secondaryClassName="text-[11px] text-[#94A3B8]"
                      />
                    </div>

                    {/* Col 2: Your Bid / Offered Price */}
                    <div className="rounded-xl border border-[#0B43A8]/30 bg-[#EFF6FF]/60 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#0B43A8]">
                        {latest.kind === "bid"
                          ? "Your Bid Price"
                          : latest.kind === "buy_now"
                            ? "Your Buy Now Price"
                            : "Your Offered Price"}
                      </p>
                      <PriceDisplay
                        amountUsd={latest.amountUsd}
                        showSecondary
                        className="mt-1 text-xl text-[#071B38]"
                        secondaryClassName="text-[11px] text-[#475569]"
                      />
                    </div>

                    {/* Col 3: Dealer Return Counter-Offer / Accepted Price */}
                    <div
                      className={`rounded-xl border p-3.5 ${
                        isCountered
                          ? "border-[#D4AF37] bg-gradient-to-br from-[#FFFDF5] to-[#FEF7DC]"
                          : isAcceptedOrPaid
                            ? "border-[#16C784]/45 bg-[#ECFDF5]"
                            : "border-[#E2E8F2] bg-white"
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isCountered
                            ? "text-[#926B07]"
                            : isAcceptedOrPaid
                              ? "text-[#087A60]"
                              : "text-[#64748B]"
                        }`}
                      >
                        {isCountered
                          ? "Dealer Return Offer Price"
                          : isAcceptedOrPaid
                            ? "Final Agreed Trade Price"
                            : "Dealer Return Trade Status"}
                      </p>

                      {isCountered && latest.counterOfferUsd !== null ? (
                        <PriceDisplay
                          amountUsd={latest.counterOfferUsd}
                          showSecondary
                          className="mt-1 text-xl text-[#071B38]"
                          secondaryClassName="text-[11px] text-[#8A6100]"
                        />
                      ) : isAcceptedOrPaid ? (
                        <PriceDisplay
                          amountUsd={latest.amountUsd}
                          showSecondary
                          className="mt-1 text-xl text-[#065F46]"
                          secondaryClassName="text-[11px] text-[#087A60]"
                        />
                      ) : (
                        <p className="mt-2 text-xs font-semibold text-[#64748B]">
                          {latest.status === "reverted"
                            ? "Bid reverted by you"
                            : latest.status === "cancelled"
                              ? "Trade cancelled"
                              : "Waiting for dealer counter-offer or acceptance"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Interactive Negotiation & Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF1F7] bg-white px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* If Dealer Counter-Offer arrived -> Accept Counter OR Counter Back */}
                      {isCountered && latest.counterOfferUsd !== null && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              void handleAction(
                                latest.id,
                                "accept_counter",
                                `Accepted dealer return offer of ${formatPrice(latest.counterOfferUsd!)} for ${latest.gemName}! Moved to Accepted Trades.`
                              )
                            }
                            className="bg-[#087A60] text-xs font-bold text-white hover:bg-[#06634D]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept Return Offer ({formatPrice(latest.counterOfferUsd)})
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                              setCounterOpenId(counterOpenId === latest.id ? null : latest.id);
                              setCounterInput(
                                String(
                                  Math.round(
                                    convertFromUsd(
                                      Math.round((latest.amountUsd + latest.counterOfferUsd!) / 2),
                                      currency
                                    )
                                  )
                                )
                              );
                            }}
                            className="border-[#0B43A8]/40 text-xs font-bold text-[#0B43A8] hover:bg-[#EFF6FF]"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                            Send Counter Back
                          </Button>
                        </>
                      )}

                      {/* If Leading Bid -> Revert Bid */}
                      {latest.kind === "bid" && latest.status === "leading" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            void handleAction(
                              latest.id,
                              "revert_bid",
                              `Reverted your leading bid on ${latest.gemName}.`
                            )
                          }
                          className="border-[#EA3943]/40 text-xs font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Revert Bid
                        </Button>
                      )}

                      {/* If Pending / Leading -> Demo test buttons so user can test dealer return counter-offer or acceptance */}
                      {(latest.status === "pending_seller" || latest.status === "leading") && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                              const midCounter = Math.round(
                                (latest.amountUsd + latest.askPriceUsd) / 2
                              );
                              const counterPrice =
                                midCounter === latest.amountUsd
                                  ? latest.amountUsd + 350
                                  : midCounter;
                              void handleAction(
                                latest.id,
                                "dealer_counter",
                                `${latest.dealerName} returned a counter-offer price of ${formatPrice(counterPrice)} on ${latest.gemName}!`,
                                { counterAmountUsd: counterPrice }
                              );
                            }}
                            className="border-[#D4AF37] bg-[#FFFDF5] text-xs font-bold text-[#8A6100] hover:bg-[#FEF7E0]"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                            Simulate Dealer Counter-Offer
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              void handleAction(
                                latest.id,
                                "accept_trade",
                                `${latest.dealerName} accepted your trade on ${latest.gemName}! Ready for Escrow.`
                              )
                            }
                            className="bg-[#087A60] text-xs font-bold text-white hover:bg-[#06634D]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Dealer Accepted
                          </Button>
                        </>
                      )}

                      {/* If Accepted -> Confirm Escrow & Ship */}
                      {latest.status === "accepted" && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            void handleAction(
                              latest.id,
                              "confirm_escrow",
                              `Escrow payment confirmed for ${latest.gemName}! Insured Brinks / Malca-Amit dispatch queued.`
                            )
                          }
                          className="bg-gradient-to-r from-[#071B38] to-[#0B43A8] text-xs font-bold text-white hover:opacity-95"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#E8CC6E]" />
                          Confirm Escrow Payment &amp; Ship
                        </Button>
                      )}

                      {isNegotiable && latest.kind === "offer" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            void handleAction(
                              latest.id,
                              "cancel",
                              `Cancelled offer on ${latest.gemName}.`
                            )
                          }
                          className="border-[#CBD5E1] text-xs font-semibold text-[#64748B]"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                    </div>

                    {isAcceptedOrPaid && (
                      <span className="text-[11px] font-semibold text-[#087A60]">
                        {user?.addressLine
                          ? `Ship to: ${user.addressLine}, ${user.city ?? user.countryCode}`
                          : "Add delivery address in Settings"}
                      </span>
                    )}
                  </div>

                  {/* Inline Buyer Counter-Back Form */}
                  {counterOpenId === latest.id && (
                    <form
                      onSubmit={(e) => void handleBuyerCounterSubmit(e, latest)}
                      className="flex flex-col gap-2.5 border-t border-[#D4AF37]/30 bg-[#FFFDF5] px-5 py-3.5 sm:flex-row sm:items-center"
                    >
                      <span className="text-xs font-bold text-[#071B38]">
                        Your New Counter-Offer ({currency}):
                      </span>
                      <div className="relative flex-1 max-w-xs">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 cgx-numeric text-xs font-bold text-[#0B43A8]">
                          {meta.symbol}
                        </span>
                        <Input
                          type="number"
                          min={1}
                          step="any"
                          value={counterInput}
                          onChange={(e) => setCounterInput(e.target.value)}
                          className="h-9 pl-10 cgx-numeric font-bold bg-white"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={isBusy}
                        className="bg-[#0B43A8] text-xs font-bold text-white hover:bg-[#071B38]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Revised Price
                      </Button>
                    </form>
                  )}

                  {/* Per-Gem Bid & Negotiation History (when >1 bid/offer on this stone) */}
                  {history.length > 1 && (
                    <div className="border-t border-[#EDF1F7] bg-[#FAFCFF] px-5 py-3">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        <History className="h-3.5 w-3.5 text-[#0B43A8]" />
                        All Your Bids &amp; Offers on This Gemstone ({history.length})
                      </p>
                      <div className="space-y-1.5">
                        {history.map((h) => {
                          const hBadge = getStatusBadge(h);
                          return (
                            <div
                              key={h.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F2] bg-white px-3 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${hBadge.className}`}
                                >
                                  {hBadge.label}
                                </span>
                                <span className="font-semibold text-[#334155]">
                                  {h.kind === "bid"
                                    ? "Bid"
                                    : h.kind === "buy_now"
                                      ? "Buy Now"
                                      : "Offer"}
                                </span>
                                <span className="text-[11px] text-[#94A3B8]">
                                  {formatTimestamp(h.createdAt)}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-[#071B38]">
                                  Yours: {formatPrice(h.amountUsd)}
                                </span>
                                {h.counterOfferUsd !== null && (
                                  <span className="font-bold text-[#926B07]">
                                    Dealer Return: {formatPrice(h.counterOfferUsd)}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function MyTradesPage() {
  return (
    <RequireAuthGuard requiredRole="buyer">
      <MyTradesContent />
    </RequireAuthGuard>
  );
}
