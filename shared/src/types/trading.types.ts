export type TradeStatus =
  | "pending_seller"
  | "countered"
  | "agreed"
  | "approved_reserved"
  | "checked_out"
  | "expired"
  | "rejected"
  | "cancelled";

export interface TradeOffer {
  id: string;
  listingId: string;
  buyerId: string;
  businessId: string;
  offeredPrice: number;
  currency: string;
  status: TradeStatus;
  createdAt: string;
}
