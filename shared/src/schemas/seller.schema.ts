import { z } from "zod";

export const createSellerListingSchema = z.object({
  name: z.string().trim().min(3, "Gemstone title must be at least 3 characters").max(140),
  type: z.string().trim().min(2, "Gemstone variety is required").max(80),
  weight: z.string().trim().min(1, "Carat weight is required (e.g. 3.45 ct)").max(30),
  priceUsd: z.number().positive("Asking price in USD must be greater than 0"),
  origin: z.string().trim().min(2, "Origin region is required").max(80),
  labName: z.string().trim().min(2, "Laboratory name is required").max(40).default("GIA"),
  qualityGrade: z.string().trim().min(1).max(20).default("AAA"),
  dimensionsMm: z.string().trim().max(80).optional().default(""),
  shapeAndCut: z.string().trim().max(80).optional().default("Ceylon Oval Mixed Cut"),
  clarity: z.string().trim().max(80).optional().default("Eye-Clean (VVS)"),
  unheated: z.boolean().default(true),
  isAuction: z.boolean().default(false),
  description: z
    .string()
    .trim()
    .min(15, "Please add a clear gemstone description (at least 15 characters)")
    .max(2000),
  image: z.string().trim().min(1, "Primary gemstone photo is required"),
  galleryImages: z.array(z.string().trim().min(1)).max(6).optional().default([]),
  videoUrl: z.string().trim().max(500).nullable().optional(),
});

export const sellerTradeDecisionSchema = z.object({
  decision: z.enum(["accept", "counter", "decline"]),
  counterAmountUsd: z.number().positive("Counter-offer price must be positive").optional(),
  note: z.string().trim().max(300).optional(),
});

export const toggleSellerLiveSchema = z.object({
  isLive: z.boolean(),
  title: z.string().trim().min(3).max(160).optional(),
  activeListingId: z.string().trim().max(120).nullable().optional(),
});

export type CreateSellerListingInput = z.infer<typeof createSellerListingSchema>;
export type SellerTradeDecisionInput = z.infer<typeof sellerTradeDecisionSchema>;
export type ToggleSellerLiveInput = z.infer<typeof toggleSellerLiveSchema>;
