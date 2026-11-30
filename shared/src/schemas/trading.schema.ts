import { z } from "zod";
import { appConfig } from "../config/app.config";

export const createTradeOfferSchema = z.object({
  listingId: z.string().uuid(),
  offeredPrice: z.number().positive(),
  currency: z.enum(appConfig.supportedCurrencies).default("USD"),
  note: z.string().max(1000).optional(),
});

export type CreateTradeOfferInput = z.infer<typeof createTradeOfferSchema>;

export const placeBidSchema = z.object({
  auctionId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.enum(appConfig.supportedCurrencies).default("USD"),
  idempotencyKey: z.string().min(8).max(128),
});

export type PlaceBidInput = z.infer<typeof placeBidSchema>;
