import { describe, it, expect } from "vitest";
import type { TenantMembership } from "@cgx/shared";
import { assertTenantPermission } from "@/core/middleware/tenant.middleware";
import { assertTradingApprovalLimit } from "@/modules/trading/domain/policies/trading-approval.policy";

describe("Multi-tenant authorization & trading policies", () => {
  const member: TenantMembership = {
    businessId: "biz-123",
    userId: "user-1",
    roleName: "Trader",
    isOwner: false,
    permissions: ["inventory:read", "trading:negotiate", "trading:approve"],
    tradingApprovalLimitUsd: 5000,
  };

  it("allows an active member with the required permission", () => {
    expect(() => assertTenantPermission(member, "biz-123", "trading:negotiate")).not.toThrow();
  });

  it("rejects cross-tenant access even if permission exists", () => {
    expect(() => assertTenantPermission(member, "biz-999", "inventory:read")).toThrow(
      /not an active member/
    );
  });

  it("rejects missing permission for non-owner", () => {
    expect(() => assertTenantPermission(member, "biz-123", "roles:manage")).toThrow(
      /Missing business permission/
    );
  });

  it("allows business owner for any business permission and amount", () => {
    const owner: TenantMembership = { ...member, isOwner: true, permissions: [] };
    expect(() => assertTenantPermission(owner, "biz-123", "roles:manage")).not.toThrow();
    expect(() => assertTradingApprovalLimit(owner, 100000)).not.toThrow();
  });

  it("blocks non-owner trade approval exceeding USD limit", () => {
    expect(() => assertTradingApprovalLimit(member, 5000)).not.toThrow();
    expect(() => assertTradingApprovalLimit(member, 7500)).toThrow(/exceeds member trading approval limit/);
  });
});
