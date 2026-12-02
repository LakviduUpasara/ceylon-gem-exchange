import { z } from "zod";

const gemSnapshotFields = {
  gemId: z.string().trim().min(1, "Gem ID is required").max(120),
  gemName: z.string().trim().min(1, "Gem name is required").max(160),
  gemWeight: z.string().trim().min(1).max(40),
  gemImage: z.string().trim().min(1).max(300),
  passportId: z.string().trim().min(1).max(60),
  dealerSlug: z.string().trim().min(1).max(120),
  dealerName: z.string().trim().min(1).max(140),
  askPriceUsd: z.number().positive("Asking price must be positive"),
  streamId: z.string().trim().max(120).nullable().optional(),
};

export const placeBidTradeSchema = z.object({
  ...gemSnapshotFields,
  amountUsd: z.number().positive("Bid amount must be positive"),
});

export const createOfferTradeSchema = z.object({
  ...gemSnapshotFields,
  amountUsd: z.number().positive("Offer amount must be positive"),
  note: z.string().trim().max(400).optional(),
});

export const createBuyNowTradeSchema = z.object({
  ...gemSnapshotFields,
  amountUsd: z.number().positive("Purchase price must be positive"),
});

export const updateTradeStatusSchema = z.object({
  action: z.enum([
    "revert_bid",
    "accept_trade",
    "confirm_escrow",
    "cancel",
    "dealer_counter",
    "buyer_counter",
    "accept_counter",
  ]),
  counterAmountUsd: z.number().positive("Counter-offer price must be positive").optional(),
  counterNote: z.string().trim().max(300).optional(),
});

export type PlaceBidTradeInput = z.infer<typeof placeBidTradeSchema>;
export type CreateOfferTradeInput = z.infer<typeof createOfferTradeSchema>;
export type CreateBuyNowTradeInput = z.infer<typeof createBuyNowTradeSchema>;
export type UpdateTradeStatusInput = z.infer<typeof updateTradeStatusSchema>;
