import type { PlatformRole, BusinessPermission } from "../config/permissions.config";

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
