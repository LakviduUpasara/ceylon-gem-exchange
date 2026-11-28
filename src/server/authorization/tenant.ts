import "server-only";

import type { BusinessPermission } from "@/config/permissions.config";

export interface TenantMembership {
  businessId: string;
  userId: string;
  roleName: string;
  isOwner: boolean;
  permissions: readonly BusinessPermission[];
  tradingApprovalLimitUsd: number | null;
}

/**
 * Verifies that the authenticated user has an active membership in `businessId`
 * and holds the required business-scoped permission.
 *
 * Never trust a businessId from client input without calling this guard.
 */
export function assertTenantPermission(
  membership: TenantMembership | null,
  businessId: string,
  requiredPermission: BusinessPermission
): asserts membership is TenantMembership {
  if (!membership || membership.businessId !== businessId) {
    throw new Error("FORBIDDEN: User is not an active member of this business workspace.");
  }

  if (membership.isOwner) {
    return;
  }

  if (!membership.permissions.includes(requiredPermission)) {
    throw new Error(`FORBIDDEN: Missing business permission "${requiredPermission}".`);
  }
}
