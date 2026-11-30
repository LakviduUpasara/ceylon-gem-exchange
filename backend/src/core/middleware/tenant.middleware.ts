import type { BusinessPermission, TenantMembership } from "@cgx/shared";
import { AppError } from "@/core/errors/app-error";

/**
 * Verifies that the authenticated user has an active membership in `businessId`
 * and holds the required business-scoped permission.
 * Never trust a businessId received from frontend requests without this check.
 */
export function assertTenantPermission(
  membership: TenantMembership | null,
  businessId: string,
  requiredPermission: BusinessPermission
): asserts membership is TenantMembership {
  if (!membership || membership.businessId !== businessId) {
    throw new AppError(
      "FORBIDDEN",
      "User is not an active member of this business workspace.",
      403
    );
  }

  if (membership.isOwner) {
    return;
  }

  if (!membership.permissions.includes(requiredPermission)) {
    throw new AppError(
      "FORBIDDEN",
      `Missing business permission "${requiredPermission}".`,
      403
    );
  }
}
