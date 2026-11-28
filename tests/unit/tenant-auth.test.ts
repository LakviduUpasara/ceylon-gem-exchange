import { describe, it, expect } from "vitest";
import { assertTenantPermission, type TenantMembership } from "@/server/authorization/tenant";

describe("assertTenantPermission", () => {
  const member: TenantMembership = {
    businessId: "biz-123",
    userId: "user-1",
    roleName: "Trader",
    isOwner: false,
    permissions: ["inventory:read", "trading:negotiate"],
    tradingApprovalLimitUsd: 5000,
  };

  it("allows an active member with the required permission", () => {
    expect(() => assertTenantPermission(member, "biz-123", "trading:negotiate")).not.toThrow();
  });

  it("rejects cross-tenant access even if permission exists", () => {
    expect(() => assertTenantPermission(member, "biz-999", "inventory:read")).toThrow(/FORBIDDEN/);
  });

  it("rejects missing permission for non-owner", () => {
    expect(() => assertTenantPermission(member, "biz-123", "trading:approve")).toThrow(/FORBIDDEN/);
  });

  it("allows business owner for any business permission", () => {
    const owner: TenantMembership = { ...member, isOwner: true, permissions: [] };
    expect(() => assertTenantPermission(owner, "biz-123", "roles:manage")).not.toThrow();
  });
});
