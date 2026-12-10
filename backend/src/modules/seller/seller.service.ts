import { randomInt, randomUUID } from "node:crypto";
import type {
  CreateSellerListingInput,
  SellerGemListing,
  SellerLiveBroadcastState,
  SellerStudioPayload,
  SellerTradeDecisionInput,
  ToggleSellerLiveInput,
  UserTradeRecord,
} from "@cgx/shared";
import { AppError } from "@/core/errors/app-error";
import { createSupabaseAdminClient } from "@/infrastructure/supabase/client";
import { getUserProfileById } from "@/modules/auth/auth.service";
import {
  applySellerDecisionToTrade,
  getIncomingTradesForSeller,
} from "@/modules/trades/trades.service";

// In-memory store for local dev / tests + sub-2ms studio response cache
const localListings = new Map<string, SellerGemListing>();
const liveSessionsByBusiness = new Map<string, SellerLiveBroadcastState>();
const studioOverviewCache = new Map<
  string,
  { payload: SellerStudioPayload; expiresAt: number }
>();
const STUDIO_CACHE_TTL_MS = 20_000;

export function invalidateSellerStudioCache(userId?: string) {
  if (userId) {
    studioOverviewCache.delete(userId);
  } else {
    studioOverviewCache.clear();
  }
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
  return (
    error.code === "42501" ||
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205"
  );
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CG";
}

function generateAutoPassport(): { passport: string; sku: string } {
  const num = randomInt(1000, 9999);
  return {
    passport: `CGX-LK-${num}`,
    sku: `LOT-${num}`,
  };
}

interface DbSellerListingRow {
  id: string;
  business_id: string;
  owner_user_id: string;
  dealer_slug: string;
  dealer_name: string;
  dealer_initials: string;
  name: string;
  type: string;
  weight: string;
  price_usd: number | string;
  origin: string;
  grade: string;
  lab_name: string;
  passport: string;
  sku: string;
  dimensions_mm: string;
  shape_and_cut: string;
  clarity: string;
  unheated: boolean;
  is_auction: boolean;
  description: string;
  image: string;
  gallery_images: string[] | null;
  video_url: string | null;
  status: "active" | "reserved" | "sold" | "archived";
  bids: number;
  created_at: string;
}

function mapDbRowToListing(row: DbSellerListingRow): SellerGemListing {
  return {
    id: row.id,
    businessId: row.business_id,
    ownerUserId: row.owner_user_id,
    dealerSlug: row.dealer_slug,
    dealerName: row.dealer_name,
    dealerInitials: row.dealer_initials,
    name: row.name,
    type: row.type,
    weight: row.weight,
    priceUsd: Number(row.price_usd),
    origin: row.origin,
    grade: row.grade,
    labName: row.lab_name,
    passport: row.passport,
    sku: row.sku,
    dimensionsMm: row.dimensions_mm,
    shapeAndCut: row.shape_and_cut,
    clarity: row.clarity,
    unheated: row.unheated,
    isAuction: row.is_auction,
    description: row.description,
    image: row.image,
    galleryImages: Array.isArray(row.gallery_images) ? row.gallery_images : [],
    videoUrl: row.video_url,
    status: row.status,
    bids: Number(row.bids ?? 0),
    createdAt: row.created_at,
  };
}

function mapListingToDbRow(item: SellerGemListing): DbSellerListingRow {
  return {
    id: item.id,
    business_id: item.businessId,
    owner_user_id: item.ownerUserId,
    dealer_slug: item.dealerSlug,
    dealer_name: item.dealerName,
    dealer_initials: item.dealerInitials,
    name: item.name,
    type: item.type,
    weight: item.weight,
    price_usd: item.priceUsd,
    origin: item.origin,
    grade: item.grade,
    lab_name: item.labName,
    passport: item.passport,
    sku: item.sku,
    dimensions_mm: item.dimensionsMm,
    shape_and_cut: item.shapeAndCut,
    clarity: item.clarity,
    unheated: item.unheated,
    is_auction: item.isAuction,
    description: item.description,
    image: item.image,
    gallery_images: item.galleryImages,
    video_url: item.videoUrl,
    status: item.status,
    bids: item.bids,
    created_at: item.createdAt,
  };
}

async function readSupabaseMetaListings(userId: string): Promise<SellerGemListing[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.auth.admin.getUserById(userId);
  const meta = (data.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
  const list = Array.isArray(meta.cgx_seller_listings)
    ? (meta.cgx_seller_listings as SellerGemListing[])
    : [];
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function writeSupabaseMetaListings(
  userId: string,
  list: SellerGemListing[]
): Promise<void> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.auth.admin.getUserById(userId);
  const existingMeta = (data.user?.user_metadata as Record<string, unknown> | undefined) ?? {};
  await admin.auth.admin.updateUserById(userId, {
    user_metadata: {
      ...existingMeta,
      cgx_seller_listings: list.slice(0, 40),
    },
  });
}

export async function listAllPublicSellerListings(): Promise<SellerGemListing[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("seller_listings")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(100);

    if (!error && Array.isArray(data)) {
      return (data as DbSellerListingRow[]).map(mapDbRowToListing);
    }

    if (isSchemaOrPermissionError(error)) {
      // Combine in-memory cache + Supabase auth metadata listings
      const byId = new Map<string, SellerGemListing>();
      for (const item of localListings.values()) {
        if (item.status === "active") byId.set(item.id, item);
      }
      const { data: usersPage } = await admin.auth.admin.listUsers({ page: 1, perPage: 100 });
      for (const usr of usersPage?.users ?? []) {
        const meta = (usr.user_metadata as Record<string, unknown> | undefined) ?? {};
        const list = Array.isArray(meta.cgx_seller_listings)
          ? (meta.cgx_seller_listings as SellerGemListing[])
          : [];
        for (const item of list) {
          if (item.status === "active") byId.set(item.id, item);
        }
      }
      return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }

  return Array.from(localListings.values())
    .filter((item) => item.status === "active")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPublicSellerListingById(id: string): Promise<SellerGemListing | null> {
  const all = await listAllPublicSellerListings();
  return all.find((item) => item.id === id) ?? null;
}

export function listActiveSellerBroadcasts(): SellerLiveBroadcastState[] {
  return Array.from(liveSessionsByBusiness.values()).filter((s) => s.isLive);
}

async function getListingsForSeller(
  userId: string,
  businessId: string
): Promise<SellerGemListing[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("seller_listings")
      .select("*")
      .eq("business_id", businessId)
      .neq("status", "archived")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      return (data as DbSellerListingRow[]).map(mapDbRowToListing);
    }

    if (isSchemaOrPermissionError(error)) {
      const metaList = await readSupabaseMetaListings(userId);
      const merged = new Map<string, SellerGemListing>();
      for (const item of metaList) {
        if (item.status !== "archived") merged.set(item.id, item);
      }
      for (const item of localListings.values()) {
        if (item.businessId === businessId && item.status !== "archived") {
          merged.set(item.id, item);
        }
      }
      return Array.from(merged.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }

  return Array.from(localListings.values())
    .filter((item) => item.businessId === businessId && item.status !== "archived")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function requireSellerProfile(userId: string) {
  const profile = await getUserProfileById(userId);
  if (!profile.sellerBusiness) {
    throw new AppError(
      "FORBIDDEN",
      "Activate your Seller Showroom from your Account Menu first to access Seller Studio.",
      403
    );
  }
  return { profile, business: profile.sellerBusiness };
}

export async function getSellerStudioOverview(userId: string): Promise<SellerStudioPayload> {
  if (isSupabaseConfigured()) {
    const cached = studioOverviewCache.get(userId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.payload;
    }
  }

  const { profile, business } = await requireSellerProfile(userId);
  const listings = await getListingsForSeller(userId, business.businessId);
  const incomingTrades = await getIncomingTradesForSeller(
    business.slug,
    listings.map((l) => l.id)
  );

  const liveSession: SellerLiveBroadcastState = liveSessionsByBusiness.get(business.businessId) ?? {
    businessId: business.businessId,
    dealerSlug: business.slug,
    dealerName: business.businessName,
    hostName: `${profile.firstName} ${profile.lastName}`.trim(),
    isLive: false,
    title: `${business.businessName} · Live Ceylon Gem Inspection Desk`,
    activeListingId: listings[0]?.id ?? null,
    startedAt: null,
    viewerCount: 0,
  };

  let incomingPendingOffers = 0;
  let activeBidsReceived = 0;
  let acceptedTradesCount = 0;
  let totalRevenuePotentialUsd = 0;

  for (const t of incomingTrades) {
    if (t.kind === "offer" && (t.status === "pending_seller" || t.status === "countered")) {
      incomingPendingOffers += 1;
      totalRevenuePotentialUsd += t.amountUsd;
    } else if (t.kind === "bid" && t.status === "leading") {
      activeBidsReceived += 1;
      totalRevenuePotentialUsd += t.amountUsd;
    } else if (t.status === "accepted" || t.status === "escrow_paid") {
      acceptedTradesCount += 1;
      totalRevenuePotentialUsd += t.amountUsd;
    }
  }

  const payload: SellerStudioPayload = {
    listings,
    incomingTrades,
    liveSession,
    summary: {
      publishedListings: listings.length,
      incomingPendingOffers,
      activeBidsReceived,
      acceptedTradesCount,
      totalRevenuePotentialUsd,
    },
  };

  if (isSupabaseConfigured()) {
    studioOverviewCache.set(userId, {
      payload,
      expiresAt: Date.now() + STUDIO_CACHE_TTL_MS,
    });
  }

  return payload;
}

export async function createSellerGemListing(
  userId: string,
  input: CreateSellerListingInput
): Promise<SellerGemListing> {
  const { business } = await requireSellerProfile(userId);
  const { passport, sku } = generateAutoPassport();
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  const id = `gem-${slugBase || "ceylon"}-${randomUUID().slice(0, 6)}`;

  const listing: SellerGemListing = {
    id,
    businessId: business.businessId,
    ownerUserId: userId,
    dealerSlug: business.slug,
    dealerName: business.businessName,
    dealerInitials: computeInitials(business.businessName),
    name: input.name,
    type: input.type,
    weight: input.weight.toLowerCase().includes("ct") ? input.weight : `${input.weight} ct`,
    priceUsd: Math.round(input.priceUsd),
    origin: input.origin,
    grade: `${input.qualityGrade} · ${input.labName}`,
    labName: input.labName,
    passport,
    sku,
    dimensionsMm: input.dimensionsMm || "9.40 × 7.60 × 5.20 mm",
    shapeAndCut: input.shapeAndCut || "Ceylon Oval Mixed Cut",
    clarity: input.clarity || "Eye-Clean (VVS)",
    unheated: input.unheated,
    isAuction: input.isAuction,
    description: input.description,
    image: input.image,
    galleryImages: input.galleryImages.length > 0 ? input.galleryImages : [input.image],
    videoUrl: input.videoUrl ?? null,
    status: "active",
    bids: input.isAuction ? 1 : 0,
    createdAt: new Date().toISOString(),
  };

  localListings.set(listing.id, listing);

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("seller_listings").insert(mapListingToDbRow(listing));
    if (error && isSchemaOrPermissionError(error)) {
      // Avoid putting massive base64 blobs into Auth user_metadata if user uploaded local file
      const metaSafeListing: SellerGemListing = {
        ...listing,
        image: listing.image.startsWith("data:")
          ? "/images/gemstones/royal-blue-sapphire.jpg"
          : listing.image,
        galleryImages: listing.galleryImages.filter((u) => !u.startsWith("data:")),
      };
      const existing = await readSupabaseMetaListings(userId);
      await writeSupabaseMetaListings(userId, [metaSafeListing, ...existing]);
    } else if (error) {
      throw new AppError("INTERNAL_ERROR", `Failed to publish gemstone: ${error.message}`, 500);
    }
  }

  invalidateSellerStudioCache(userId);
  return listing;
}

export async function archiveSellerGemListing(userId: string, listingId: string): Promise<void> {
  const { business } = await requireSellerProfile(userId);
  const existing = localListings.get(listingId);
  if (existing && existing.businessId === business.businessId) {
    localListings.set(listingId, { ...existing, status: "archived" });
  }

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("seller_listings")
      .update({ status: "archived" })
      .eq("id", listingId)
      .eq("business_id", business.businessId);

    if (error && isSchemaOrPermissionError(error)) {
      const metaList = await readSupabaseMetaListings(userId);
      await writeSupabaseMetaListings(
        userId,
        metaList.map((item) => (item.id === listingId ? { ...item, status: "archived" } : item))
      );
    }
  }
  invalidateSellerStudioCache(userId);
}

export async function decideSellerIncomingTrade(
  userId: string,
  tradeId: string,
  input: SellerTradeDecisionInput
): Promise<UserTradeRecord> {
  const { business } = await requireSellerProfile(userId);
  const listings = await getListingsForSeller(userId, business.businessId);
  invalidateSellerStudioCache(userId);
  return applySellerDecisionToTrade(
    tradeId,
    business.slug,
    business.businessName,
    listings.map((l) => l.id),
    input
  );
}

export async function toggleSellerLiveBroadcast(
  userId: string,
  input: ToggleSellerLiveInput
): Promise<SellerLiveBroadcastState> {
  const { profile, business } = await requireSellerProfile(userId);
  const previous = liveSessionsByBusiness.get(business.businessId);

  const nextState: SellerLiveBroadcastState = {
    businessId: business.businessId,
    dealerSlug: business.slug,
    dealerName: business.businessName,
    hostName: `${profile.firstName} ${profile.lastName}`.trim(),
    isLive: input.isLive,
    title:
      input.title?.trim() ||
      previous?.title ||
      `${business.businessName} · Live Ceylon Gem Inspection Desk`,
    activeListingId: input.activeListingId ?? previous?.activeListingId ?? null,
    startedAt: input.isLive ? previous?.startedAt ?? new Date().toISOString() : null,
    viewerCount: input.isLive ? Math.max(12, previous?.viewerCount ?? 18) : 0,
  };

  liveSessionsByBusiness.set(business.businessId, nextState);
  invalidateSellerStudioCache(userId);
  return nextState;
}
