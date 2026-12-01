import type { PlatformRole, BusinessPermission } from "../config/permissions.config";

export type WorkspaceMode = "buyer" | "seller";
export type KybStatus = "pending" | "verified" | "rejected" | "suspended";

export interface SellerWorkspaceSummary {
  businessId: string;
  slug: string;
  businessName: string;
  city: string;
  ngjaLicense: string | null;
  kybStatus: KybStatus;
}

export interface AuthUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  countryCode: string;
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
