import type { UserTradeRecord } from "./trade.types";

export interface SellerGemListing {
  id: string;
  businessId: string;
  ownerUserId: string;
  dealerSlug: string;
  dealerName: string;
  dealerInitials: string;
  name: string;
  type: string;
  weight: string;
  priceUsd: number;
  origin: string;
  grade: string;
  labName: string;
  passport: string;
  sku: string;
  dimensionsMm: string;
  shapeAndCut: string;
  clarity: string;
  unheated: boolean;
  isAuction: boolean;
  description: string;
  image: string;
  galleryImages: string[];
  videoUrl: string | null;
  status: "active" | "reserved" | "sold" | "archived";
  bids: number;
  createdAt: string;
}

export interface SellerLiveBroadcastState {
  businessId: string;
  dealerSlug: string;
  dealerName: string;
  hostName: string;
  isLive: boolean;
  title: string;
  activeListingId: string | null;
  startedAt: string | null;
  viewerCount: number;
}

export interface SellerStudioSummary {
  publishedListings: number;
  incomingPendingOffers: number;
  activeBidsReceived: number;
  acceptedTradesCount: number;
  totalRevenuePotentialUsd: number;
}

export interface SellerStudioPayload {
  listings: SellerGemListing[];
  incomingTrades: UserTradeRecord[];
  liveSession: SellerLiveBroadcastState;
  summary: SellerStudioSummary;
}
