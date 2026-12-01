import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required").max(80),
    lastName: z.string().trim().min(1, "Last name is required").max(80),
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
    countryCode: z.string().trim().min(2).max(10),
    enableSellerShowroom: z.boolean().default(false),
    businessName: z.string().trim().max(120).optional(),
    city: z.string().trim().max(80).optional(),
    ngjaLicense: z.string().trim().max(60).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.enableSellerShowroom) {
      if (!data.businessName || data.businessName.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["businessName"],
          message: "Showroom / Gem business name is required to enable Seller mode",
        });
      }
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["city"],
          message: "City / trading hub is required for Seller Showrooms",
        });
      }
    }
  });

export const activateSellerShowroomSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Showroom / Gem business name must be at least 2 characters")
    .max(120),
  city: z.string().trim().min(2, "City / trading hub is required").max(80),
  ngjaLicense: z.string().trim().max(60).optional(),
});

export const switchWorkspaceModeSchema = z.object({
  mode: z.enum(["buyer", "seller"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ActivateSellerShowroomInput = z.infer<typeof activateSellerShowroomSchema>;
export type SwitchWorkspaceModeInput = z.infer<typeof switchWorkspaceModeSchema>;
