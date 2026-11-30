import type { TenantMembership } from "@cgx/shared";
import { AppError } from "@/core/errors/app-error";

/**
 * Domain policy enforcing seller team member trading approval limits.
 */
export function assertTradingApprovalLimit(
  membership: TenantMembership,
  agreedAmountUsd: number
): void {
  if (membership.isOwner) {
    return;
  }

  if (
    membership.tradingApprovalLimitUsd !== null &&
    agreedAmountUsd > membership.tradingApprovalLimitUsd
  ) {
    throw new AppError(
      "FORBIDDEN",
      `Agreed price ($${agreedAmountUsd}) exceeds member trading approval limit ($${membership.tradingApprovalLimitUsd}).`,
      403
    );
  }
}
