# Authorization & Multi-Tenant Architecture

## Two-Layer Authorization Model
1. **Platform RBAC (`src/server/authorization/rbac.ts`):** Governs platform-wide roles (`guest`, `buyer`, `seller_member`, `seller_owner`, `moderator`, `admin`, `super_admin`).
2. **Tenant Workspace Authorization (`src/server/authorization/tenant.ts`):** Governs access within `/seller/[businessId]/*` and business-scoped APIs.

## Rules
- Never trust a `businessId` from route params, query strings, or request bodies without verifying active membership in `business_members`.
- Trading approvals must also enforce `tradingApprovalLimitUsd` when configured for a team member's role.
- PostgreSQL RLS provides defense-in-depth at the database layer.
