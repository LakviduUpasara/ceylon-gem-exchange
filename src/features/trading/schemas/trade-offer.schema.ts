import { z } from "zod";

export const createTradeOfferSchema = z.object({
  listingId: z.string().uuid(),
  offeredPrice: z.number().positive(),
  currency: z.enum(["USD", "LKR", "EUR", "GBP", "CHF", "AED", "SGD", "JPY"]).default("USD"),
  note: z.string().max(1000).optional(),
});

export type CreateTradeOfferInput = z.infer<typeof createTradeOfferSchema>;
