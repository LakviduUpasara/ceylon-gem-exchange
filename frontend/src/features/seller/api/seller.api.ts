import type {
  CreateSellerListingInput,
  SellerGemListing,
  SellerLiveBroadcastState,
  SellerStudioPayload,
  SellerTradeDecisionInput,
  ToggleSellerLiveInput,
  UserTradeRecord,
} from "@cgx/shared";
import { apiFetch } from "@/lib/api/client";

const BACKEND_OFFLINE_MSG =
  "Cannot reach CGX Backend API (port 4000). Please run `npm run dev` to start both frontend and backend.";

export async function apiGetPublicSellerListings(): Promise<{
  listings: SellerGemListing[];
  liveBroadcasts: SellerLiveBroadcastState[];
}> {
  try {
    const res = await apiFetch<{
      listings: SellerGemListing[];
      liveBroadcasts: SellerLiveBroadcastState[];
    }>("/listings", { method: "GET" });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiGetPublicSellerListingById(
  id: string
): Promise<SellerGemListing | null> {
  try {
    const res = await apiFetch<{ listing: SellerGemListing }>(
      `/listings/${encodeURIComponent(id)}`,
      { method: "GET" }
    );
    if (!res.success) return null;
    return res.data.listing;
  } catch {
    return null;
  }
}

export async function apiGetSellerStudio(accessToken: string): Promise<SellerStudioPayload> {
  try {
    const res = await apiFetch<SellerStudioPayload>("/seller/studio", {
      method: "GET",
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiPublishSellerListing(
  input: CreateSellerListingInput,
  accessToken: string
): Promise<SellerGemListing> {
  try {
    const res = await apiFetch<{ listing: SellerGemListing }>("/seller/listings", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.listing;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiArchiveSellerListing(
  listingId: string,
  accessToken: string
): Promise<void> {
  try {
    const res = await apiFetch<{ archivedId: string }>(
      `/seller/listings/${encodeURIComponent(listingId)}`,
      {
        method: "DELETE",
        accessToken,
      }
    );
    if (!res.success) {
      throw new Error(res.error.message);
    }
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiSendSellerTradeDecision(
  tradeId: string,
  input: SellerTradeDecisionInput,
  accessToken: string
): Promise<UserTradeRecord> {
  try {
    const res = await apiFetch<{ trade: UserTradeRecord }>(
      `/seller/trades/${encodeURIComponent(tradeId)}/decision`,
      {
        method: "PATCH",
        body: input,
        accessToken,
      }
    );
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.trade;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiToggleSellerLive(
  input: ToggleSellerLiveInput,
  accessToken: string
): Promise<SellerLiveBroadcastState> {
  try {
    const res = await apiFetch<{ liveSession: SellerLiveBroadcastState }>("/seller/live/toggle", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.liveSession;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}
