import type {
  CreateBuyNowTradeInput,
  CreateOfferTradeInput,
  MyTradesResponsePayload,
  PlaceBidTradeInput,
  UpdateTradeStatusInput,
  UserTradeRecord,
} from "@cgx/shared";
import { apiFetch } from "@/lib/api/client";

const BACKEND_OFFLINE_MSG =
  "Cannot reach CGX Backend API (port 4000). Please run `npm run dev` to start both frontend and backend.";

export async function apiGetMyTrades(accessToken: string): Promise<MyTradesResponsePayload> {
  try {
    const res = await apiFetch<MyTradesResponsePayload>("/trades/my", {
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

export async function apiRecordBid(
  input: PlaceBidTradeInput,
  accessToken: string
): Promise<UserTradeRecord> {
  try {
    const res = await apiFetch<{ trade: UserTradeRecord }>("/trades/bid", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.trade;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiRecordTradeOffer(
  input: CreateOfferTradeInput,
  accessToken: string
): Promise<UserTradeRecord> {
  try {
    const res = await apiFetch<{ trade: UserTradeRecord }>("/trades/offer", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.trade;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiRecordBuyNow(
  input: CreateBuyNowTradeInput,
  accessToken: string
): Promise<UserTradeRecord> {
  try {
    const res = await apiFetch<{ trade: UserTradeRecord }>("/trades/buy-now", {
      method: "POST",
      body: input,
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.trade;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}

export async function apiUpdateTradeStatus(
  tradeId: string,
  action: UpdateTradeStatusInput["action"],
  accessToken: string,
  options?: { counterAmountUsd?: number; counterNote?: string }
): Promise<UserTradeRecord> {
  try {
    const res = await apiFetch<{ trade: UserTradeRecord }>(`/trades/${tradeId}/status`, {
      method: "PATCH",
      body: {
        action,
        ...(options?.counterAmountUsd !== undefined
          ? { counterAmountUsd: options.counterAmountUsd }
          : {}),
        ...(options?.counterNote ? { counterNote: options.counterNote } : {}),
      },
      accessToken,
    });
    if (!res.success) {
      throw new Error(res.error.message);
    }
    return res.data.trade;
  } catch (err) {
    if (err instanceof TypeError) throw new Error(BACKEND_OFFLINE_MSG);
    throw err;
  }
}
