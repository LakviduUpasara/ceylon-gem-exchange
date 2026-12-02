export type TradeActivityKind = "bid" | "offer" | "buy_now";

export type TradeActivityStatus =
  | "leading"
  | "outbid"
  | "reverted"
  | "pending_seller"
  | "countered"
  | "accepted"
  | "escrow_paid"
  | "cancelled";

export interface UserTradeRecord {
  id: string;
  userId: string;
  kind: TradeActivityKind;
  gemId: string;
  gemName: string;
  gemWeight: string;
  gemImage: string;
  passportId: string;
  dealerSlug: string;
  dealerName: string;
  askPriceUsd: number;
  amountUsd: number;
  counterOfferUsd: number | null;
  note: string | null;
  status: TradeActivityStatus;
  streamId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserTradesSummary {
  totalRecords: number;
  activeBids: number;
  pendingOffers: number;
  acceptedTrades: number;
  escrowPaidOrders: number;
  totalCommittedUsd: number;
}

export interface MyTradesResponsePayload {
  trades: UserTradeRecord[];
  summary: UserTradesSummary;
}
