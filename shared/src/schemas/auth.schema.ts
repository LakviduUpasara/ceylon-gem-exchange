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
    confirmPassword: z.string().min(8, "Please confirm your password").max(128).optional(),
    countryCode: z.string().trim().min(2).max(10),
    enableSellerShowroom: z.boolean().default(false),
    businessName: z.string().trim().max(120).optional(),
    city: z.string().trim().max(80).optional(),
    ngjaLicense: z.string().trim().max(60).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword !== undefined && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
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

export const verifyEmailOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code sent to your email"),
});

export const resendEmailOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const oauthExchangeSchema = z.object({
  accessToken: z.string().min(10, "Missing OAuth access token"),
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

export const completeProfileSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number (with country code, e.g. +94 77 123 4567)")
    .max(24, "Phone number is too long")
    .regex(/^[+\d][\d\s\-()]{6,23}$/, "Please enter a valid phone number"),
  addressLine: z
    .string()
    .trim()
    .min(3, "Please enter Address Line 1 (Street address / House No.)")
    .max(160, "Address Line 1 is too long"),
  addressLine2: z.string().trim().max(160, "Address Line 2 is too long").optional().default(""),
  addressLine3: z.string().trim().max(160, "Address Line 3 is too long").optional().default(""),
  city: z.string().trim().min(2, "Please enter your city / town").max(80),
  stateProvince: z.string().trim().max(80).optional().default(""),
  postalCode: z.string().trim().max(24).optional().default(""),
  countryCode: z.string().trim().min(2).max(10).default("LK"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VerifyEmailOtpInput = z.infer<typeof verifyEmailOtpSchema>;
export type ResendEmailOtpInput = z.infer<typeof resendEmailOtpSchema>;
export type OAuthExchangeInput = z.infer<typeof oauthExchangeSchema>;
export type ActivateSellerShowroomInput = z.infer<typeof activateSellerShowroomSchema>;
export type SwitchWorkspaceModeInput = z.infer<typeof switchWorkspaceModeSchema>;
export type CompleteProfileInput = z.infer<typeof completeProfileSchema>;
