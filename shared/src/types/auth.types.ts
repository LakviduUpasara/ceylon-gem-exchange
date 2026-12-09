import type { PlatformRole, BusinessPermission } from "../config/permissions.config";

export type WorkspaceMode = "buyer" | "seller";
export type KybStatus = "pending" | "verified" | "rejected" | "suspended";
export type SellerVerificationType = "br" | "nic";

export interface SellerWorkspaceSummary {
  businessId: string;
  slug: string;
  businessName: string;
  city: string;
  ngjaLicense: string | null;
  verificationType?: SellerVerificationType;
  brNumber?: string | null;
  businessLegalType?: string | null;
  nicNumber?: string | null;
  legalFullName?: string | null;
  kybStatus: KybStatus;
}

export interface AuthUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  addressLine: string | null;
  addressLine2: string | null;
  addressLine3: string | null;
  city: string | null;
  stateProvince: string | null;
  postalCode: string | null;
  countryCode: string;
  /** False on first-time sign-in until user submits Phone Number & Address */
  onboardingCompleted: boolean;
  platformRole: PlatformRole;
  /** Every CGX user can always buy, bid, and negotiate on other dealers' listings */
  canBuy: true;
  /** Active UI workspace mode on this single unified account */
  activeMode: WorkspaceMode;
  /** Present when this user has also activated a Seller Showroom on the same account */
  sellerBusiness: SellerWorkspaceSummary | null;
}

export interface AuthResponsePayload {
  user: AuthUserProfile;
  accessToken: string;
  authProvider: "supabase" | "local_dev";
}

export interface RegisterResponsePayload {
  requiresEmailVerification: boolean;
  email: string;
  message: string;
  /** Populated immediately if email confirmation is disabled or already verified */
  session?: AuthResponsePayload;
  /** Only populated in non-Supabase local dev tests */
  devOtpPreview?: string;
}

export interface AuthenticatedSession {
  userId: string;
  email: string | null;
  platformRole: PlatformRole;
}

export interface TenantMembership {
  businessId: string;
  userId: string;
  roleName: string;
  isOwner: boolean;
  permissions: readonly BusinessPermission[];
  tradingApprovalLimitUsd: number | null;
}
