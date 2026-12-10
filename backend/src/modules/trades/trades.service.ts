import { randomUUID } from "node:crypto";
import type {
  CreateBuyNowTradeInput,
  CreateOfferTradeInput,
  MyTradesResponsePayload,
  PlaceBidTradeInput,
  SellerTradeDecisionInput,
  TradeActivityStatus,
  UpdateTradeStatusInput,
  UserTradeRecord,
  UserTradesSummary,
} from "@cgx/shared";
import { AppError } from "@/core/errors/app-error";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/client";

// In-memory store for local dev / tests + resilient fallback
const localTradesByUser = new Map<string, UserTradeRecord[]>();

function roundUsdExact(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function isSchemaOrPermissionError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42501" ||
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    msg.includes("fetch failed") ||
    msg.includes("network")
  );
}

function computeSummary(trades: UserTradeRecord[]): UserTradesSummary {
  let activeBids = 0;
  let pendingOffers = 0;
  let acceptedTrades = 0;
  let escrowPaidOrders = 0;
  let totalCommittedUsd = 0;

  for (const t of trades) {
    if (t.kind === "bid" && (t.status === "leading" || t.status === "outbid")) {
      activeBids += 1;
      if (t.status === "leading") {
        totalCommittedUsd += t.amountUsd;
      }
    } else if (t.kind === "offer" && (t.status === "pending_seller" || t.status === "countered")) {
      pendingOffers += 1;
    } else if (t.status === "accepted") {
      acceptedTrades += 1;
      totalCommittedUsd += t.amountUsd;
    } else if (t.status === "escrow_paid") {
      escrowPaidOrders += 1;
      totalCommittedUsd += t.amountUsd;
    }
  }

  return {
    totalRecords: trades.length,
    activeBids,
    pendingOffers,
    acceptedTrades,
    escrowPaidOrders,
    totalCommittedUsd,
  };
}

interface DbTradeRow {
  id: string;
  user_id: string;
  kind: "bid" | "offer" | "buy_now";
  gem_id: string;
  gem_name: string;
  gem_weight: string;
  gem_image: string;
  passport_id: string;
  dealer_slug: string;
  dealer_name: string;
  ask_price_usd: number | string;
  amount_usd: number | string;
  counter_offer_usd: number | string | null;
  note: string | null;
  status: TradeActivityStatus;
  stream_id: string | null;
  created_at: string;
  updated_at: string;
}

function mapDbRowToRecord(row: DbTradeRow): UserTradeRecord {
  return {
    id: row.id,
    userId: row.user_id,
    kind: row.kind,
    gemId: row.gem_id,
    gemName: row.gem_name,
    gemWeight: row.gem_weight,
    gemImage: row.gem_image,
    passportId: row.passport_id,
    dealerSlug: row.dealer_slug,
    dealerName: row.dealer_name,
    askPriceUsd: Number(row.ask_price_usd),
    amountUsd: Number(row.amount_usd),
    counterOfferUsd: row.counter_offer_usd !== null ? Number(row.counter_offer_usd) : null,
    note: row.note,
    status: row.status,
    streamId: row.stream_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRecordToDbRow(record: UserTradeRecord): DbTradeRow {
  return {
    id: record.id,
    user_id: record.userId,
    kind: record.kind,
    gem_id: record.gemId,
    gem_name: record.gemName,
    gem_weight: record.gemWeight,
    gem_image: record.gemImage,
    passport_id: record.passportId,
    dealer_slug: record.dealerSlug,
    dealer_name: record.dealerName,
    ask_price_usd: record.askPriceUsd,
    amount_usd: record.amountUsd,
    counter_offer_usd: record.counterOfferUsd,
    note: record.note,
    status: record.status,
    stream_id: record.streamId,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  };
}

async function readSupabaseMetaTrades(userId: string): Promise<UserTradeRecord[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.auth.admin.getUserById(userId);
  const meta = (data.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
  const list = Array.isArray(meta.cgx_trades) ? (meta.cgx_trades as UserTradeRecord[]) : [];
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function writeSupabaseMetaTrades(userId: string, list: UserTradeRecord[]): Promise<void> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.auth.admin.getUserById(userId);
  const existingMeta = (data.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
  // Keep latest 80 trade records in metadata safely within Supabase Auth metadata size limits
  await admin.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...existingMeta,
      cgx_trades: list.slice(0, 80),
    },
  });
}

async function getUserTradesList(userId: string): Promise<UserTradeRecord[]> {
  if (isSupabaseConfigured()) {
    try {
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("user_trades")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        const mapped = (data as DbTradeRow[]).map(mapDbRowToRecord);
        localTradesByUser.set(userId, mapped);
        return mapped;
      }

      if (isSchemaOrPermissionError(error)) {
        const metaList = await readSupabaseMetaTrades(userId);
        localTradesByUser.set(userId, metaList);
        return metaList;
      }

      throw new AppError("INTERNAL_ERROR", error?.message ?? "Failed to fetch trade history", 500);
    } catch (err) {
      if (err instanceof AppError) throw err;
      // Graceful fallback to warm in-memory cache during transient network blips
      const cached = localTradesByUser.get(userId) ?? [];
      return [...cached].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }

  const list = localTradesByUser.get(userId) ?? [];
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function persistNewTrade(
  userId: string,
  record: UserTradeRecord,
  supersedeLeadingBidForGemId?: string
): Promise<UserTradeRecord> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();

    if (supersedeLeadingBidForGemId) {
      await admin
        .from("user_trades")
        .update({ status: "outbid", updated_at: record.updatedAt })
        .eq("user_id", userId)
        .eq("gem_id", supersedeLeadingBidForGemId)
        .eq("kind", "bid")
        .eq("status", "leading");
    }

    const { error } = await admin.from("user_trades").insert(mapRecordToDbRow(record));
    if (!error) {
      return record;
    }

    if (isSchemaOrPermissionError(error)) {
      const existing = await readSupabaseMetaTrades(userId);
      const updatedList = existing.map((t) =>
        supersedeLeadingBidForGemId &&
        t.gemId === supersedeLeadingBidForGemId &&
        t.kind === "bid" &&
        t.status === "leading"
          ? { ...t, status: "outbid" as const, updatedAt: record.updatedAt }
          : t
      );
      await writeSupabaseMetaTrades(userId, [record, ...updatedList]);
      return record;
    }

    throw new AppError("INTERNAL_ERROR", `Failed to save trade record: ${error.message}`, 500);
  }

  const existing = localTradesByUser.get(userId) ?? [];
  const nextList = existing.map((t) =>
    supersedeLeadingBidForGemId &&
    t.gemId === supersedeLeadingBidForGemId &&
    t.kind === "bid" &&
    t.status === "leading"
      ? { ...t, status: "outbid" as const, updatedAt: record.updatedAt }
      : t
  );
  localTradesByUser.set(userId, [record, ...nextList]);
  return record;
}

export async function getMyTradesActivity(userId: string): Promise<MyTradesResponsePayload> {
  const trades = await getUserTradesList(userId);
  return {
    trades,
    summary: computeSummary(trades),
  };
}

export async function recordUserBid(
  userId: string,
  input: PlaceBidTradeInput
): Promise<UserTradeRecord> {
  const now = new Date().toISOString();
  const record: UserTradeRecord = {
    id: `trd-bid-${randomUUID().slice(0, 8)}`,
    userId,
    kind: "bid",
    gemId: input.gemId,
    gemName: input.gemName,
    gemWeight: input.gemWeight,
    gemImage: input.gemImage,
    passportId: input.passportId,
    dealerSlug: input.dealerSlug,
    dealerName: input.dealerName,
    askPriceUsd: input.askPriceUsd,
    amountUsd: roundUsdExact(input.amountUsd),
    counterOfferUsd: null,
    note: null,
    status: "leading",
    streamId: input.streamId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  return persistNewTrade(userId, record, input.gemId);
}

export async function recordUserTradeOffer(
  userId: string,
  input: CreateOfferTradeInput
): Promise<UserTradeRecord> {
  const now = new Date().toISOString();
  const roundedOffer = roundUsdExact(input.amountUsd);
  // Instant auto-acceptance if buyer's offer meets or exceeds asking price
  const initialStatus: TradeActivityStatus =
    roundedOffer >= input.askPriceUsd ? "accepted" : "pending_seller";

  const record: UserTradeRecord = {
    id: `trd-off-${randomUUID().slice(0, 8)}`,
    userId,
    kind: "offer",
    gemId: input.gemId,
    gemName: input.gemName,
    gemWeight: input.gemWeight,
    gemImage: input.gemImage,
    passportId: input.passportId,
    dealerSlug: input.dealerSlug,
    dealerName: input.dealerName,
    askPriceUsd: input.askPriceUsd,
    amountUsd: roundedOffer,
    counterOfferUsd: null,
    note: input.note?.trim() || null,
    status: initialStatus,
    streamId: input.streamId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  return persistNewTrade(userId, record);
}

export async function recordUserBuyNow(
  userId: string,
  input: CreateBuyNowTradeInput
): Promise<UserTradeRecord> {
  const now = new Date().toISOString();
  const record: UserTradeRecord = {
    id: `trd-buy-${randomUUID().slice(0, 8)}`,
    userId,
    kind: "buy_now",
    gemId: input.gemId,
    gemName: input.gemName,
    gemWeight: input.gemWeight,
    gemImage: input.gemImage,
    passportId: input.passportId,
    dealerSlug: input.dealerSlug,
    dealerName: input.dealerName,
    askPriceUsd: input.askPriceUsd,
    amountUsd: roundUsdExact(input.amountUsd),
    counterOfferUsd: null,
    note: "Instant Buy Now · CGX Escrow Reservation Accepted",
    status: "accepted",
    streamId: input.streamId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  return persistNewTrade(userId, record);
}

export async function updateUserTradeStatus(
  userId: string,
  tradeId: string,
  input: UpdateTradeStatusInput
): Promise<UserTradeRecord> {
  const trades = await getUserTradesList(userId);
  const target = trades.find((t) => t.id === tradeId);
  if (!target) {
    throw new AppError("NOT_FOUND", "Trade or bid record not found", 404);
  }

  let nextStatus: TradeActivityStatus = target.status;
  let nextAmountUsd = target.amountUsd;
  let nextCounterOfferUsd = target.counterOfferUsd;
  let nextNote = target.note;

  if (input.action === "revert_bid") {
    if (target.kind !== "bid" || target.status !== "leading") {
      throw new AppError("BAD_REQUEST", "Only your active leading bid can be reverted", 400);
    }
    nextStatus = "reverted";
  } else if (input.action === "accept_trade") {
    if (
      target.status !== "pending_seller" &&
      target.status !== "countered" &&
      target.status !== "leading"
    ) {
      throw new AppError("BAD_REQUEST", "This trade is not pending acceptance", 400);
    }
    nextStatus = "accepted";
  } else if (input.action === "dealer_counter") {
    if (target.status === "escrow_paid" || target.status === "cancelled" || target.status === "reverted") {
      throw new AppError("BAD_REQUEST", "Cannot counter-offer on a closed trade", 400);
    }
    const suggested =
      input.counterAmountUsd ??
      Math.round((target.amountUsd + target.askPriceUsd) / 2);
    nextStatus = "countered";
    nextCounterOfferUsd = roundUsdExact(suggested);
    nextNote =
      input.counterNote?.trim() ||
      `Dealer returned counter-offer at $${nextCounterOfferUsd.toLocaleString()} with certified lab report included.`;
  } else if (input.action === "accept_counter") {
    if (target.status !== "countered" || !target.counterOfferUsd) {
      throw new AppError("BAD_REQUEST", "No active dealer counter-offer to accept", 400);
    }
    nextAmountUsd = target.counterOfferUsd;
    nextStatus = "accepted";
    nextNote = `Accepted dealer counter-offer at $${nextAmountUsd.toLocaleString()}.`;
  } else if (input.action === "buyer_counter") {
    if (!input.counterAmountUsd || input.counterAmountUsd <= 0) {
      throw new AppError("BAD_REQUEST", "Please enter a valid revised counter-offer price", 400);
    }
    nextAmountUsd = roundUsdExact(input.counterAmountUsd);
    nextCounterOfferUsd = null;
    nextStatus = nextAmountUsd >= target.askPriceUsd ? "accepted" : "pending_seller";
    nextNote =
      input.counterNote?.trim() ||
      `Buyer sent revised offer at $${nextAmountUsd.toLocaleString()}.`;
  } else if (input.action === "confirm_escrow") {
    if (target.status !== "accepted") {
      throw new AppError("BAD_REQUEST", "Only an accepted trade can proceed to Escrow settlement", 400);
    }
    nextStatus = "escrow_paid";
  } else if (input.action === "cancel") {
    if (target.status === "escrow_paid") {
      throw new AppError("BAD_REQUEST", "Completed escrow orders cannot be cancelled here", 400);
    }
    nextStatus = "cancelled";
  }

  const now = new Date().toISOString();
  const updated: UserTradeRecord = {
    ...target,
    amountUsd: nextAmountUsd,
    counterOfferUsd: nextCounterOfferUsd,
    note: nextNote,
    status: nextStatus,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("user_trades")
      .update({
        amount_usd: nextAmountUsd,
        counter_offer_usd: nextCounterOfferUsd,
        note: nextNote,
        status: nextStatus,
        updated_at: now,
      })
      .eq("id", tradeId)
      .eq("user_id", userId);

    if (!error) {
      return updated;
    }

    if (isSchemaOrPermissionError(error)) {
      const nextList = trades.map((t) => (t.id === tradeId ? updated : t));
      await writeSupabaseMetaTrades(userId, nextList);
      return updated;
    }

    throw new AppError("INTERNAL_ERROR", `Failed to update trade: ${error.message}`, 500);
  }

  const nextList = trades.map((t) => (t.id === tradeId ? updated : t));
  localTradesByUser.set(userId, nextList);
  return updated;
}

/**
 * Fetches all incoming buyer bids, direct offers, and Buy Now orders targeting a Seller's showroom or gems.
 * Enables real two-sided negotiation between Buyer `/my-trades` and Seller Studio.
 */
export async function getIncomingTradesForSeller(
  dealerSlug: string,
  sellerGemIds: string[]
): Promise<UserTradeRecord[]> {
  const gemIdSet = new Set(sellerGemIds);
  const matchesSeller = (t: UserTradeRecord) =>
    t.dealerSlug === dealerSlug || gemIdSet.has(t.gemId);

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("user_trades")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (!error && Array.isArray(data)) {
      return (data as DbTradeRow[]).map(mapDbRowToRecord).filter(matchesSeller);
    }

    if (isSchemaOrPermissionError(error)) {
      const { data: usersPage } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
      const combined: UserTradeRecord[] = [];
      for (const usr of usersPage?.users ?? []) {
        const meta = (usr.user_metadata as Record<string, unknown> | undefined) ?? {};
        const list = Array.isArray(meta.cgx_trades) ? (meta.cgx_trades as UserTradeRecord[]) : [];
        for (const item of list) {
          if (matchesSeller(item)) {
            combined.push(item);
          }
        }
      }
      return combined.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    throw new AppError("INTERNAL_ERROR", error?.message ?? "Failed to load incoming trades", 500);
  }

  const allLocal: UserTradeRecord[] = [];
  for (const list of localTradesByUser.values()) {
    for (const item of list) {
      if (matchesSeller(item)) {
        allLocal.push(item);
      }
    }
  }
  return allLocal.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Applies a Seller's real Accept / Counter-Offer / Decline decision directly to the Buyer's trade record.
 */
export async function applySellerDecisionToTrade(
  tradeId: string,
  dealerSlug: string,
  dealerName: string,
  sellerGemIds: string[],
  input: SellerTradeDecisionInput
): Promise<UserTradeRecord> {
  const incoming = await getIncomingTradesForSeller(dealerSlug, sellerGemIds);
  const target = incoming.find((t) => t.id === tradeId);
  if (!target) {
    throw new AppError(
      "NOT_FOUND",
      "Incoming trade or bid not found for your Seller Showroom",
      404
    );
  }

  if (target.status === "escrow_paid" || target.status === "cancelled" || target.status === "reverted") {
    throw new AppError("BAD_REQUEST", "This trade is already finalized or closed", 400);
  }

  let nextStatus: TradeActivityStatus = target.status;
  let nextCounterOfferUsd = target.counterOfferUsd;
  let nextNote = target.note;

  if (input.decision === "accept") {
    nextStatus = "accepted";
    nextNote =
      input.note?.trim() ||
      `Accepted by ${dealerName}. Ready for CGX Escrow settlement & insured delivery.`;
  } else if (input.decision === "counter") {
    if (!input.counterAmountUsd || input.counterAmountUsd <= 0) {
      throw new AppError("BAD_REQUEST", "Please enter a valid counter-offer price in USD", 400);
    }
    nextStatus = "countered";
    nextCounterOfferUsd = roundUsdExact(input.counterAmountUsd);
    nextNote =
      input.note?.trim() ||
      `${dealerName} sent a counter-offer at $${nextCounterOfferUsd.toLocaleString()}.`;
  } else if (input.decision === "decline") {
    nextStatus = "cancelled";
    nextNote = input.note?.trim() || `Declined by ${dealerName}.`;
  }

  const now = new Date().toISOString();
  const updated: UserTradeRecord = {
    ...target,
    status: nextStatus,
    counterOfferUsd: nextCounterOfferUsd,
    note: nextNote,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("user_trades")
      .update({
        status: nextStatus,
        counter_offer_usd: nextCounterOfferUsd,
        note: nextNote,
        updated_at: now,
      })
      .eq("id", tradeId);

    if (!error) {
      return updated;
    }

    if (isSchemaOrPermissionError(error)) {
      const buyerTrades = await readSupabaseMetaTrades(target.userId);
      const nextBuyerTrades = buyerTrades.map((t) => (t.id === tradeId ? updated : t));
      await writeSupabaseMetaTrades(target.userId, nextBuyerTrades);
      return updated;
    }

    throw new AppError("INTERNAL_ERROR", `Failed to save seller decision: ${error.message}`, 500);
  }

  const buyerList = localTradesByUser.get(target.userId) ?? [];
  localTradesByUser.set(
    target.userId,
    buyerList.map((t) => (t.id === tradeId ? updated : t))
  );
  return updated;
}
