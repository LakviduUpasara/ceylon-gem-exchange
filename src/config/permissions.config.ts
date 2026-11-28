export const PLATFORM_ROLES = [
  "guest",
  "buyer",
  "seller_member",
  "seller_owner",
  "moderator",
  "admin",
  "super_admin",
] as const;

export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const BUSINESS_PERMISSIONS = [
  "business:read",
  "business:update",
  "team:read",
  "team:invite",
  "team:manage",
  "roles:manage",
  "inventory:read",
  "inventory:write",
  "listings:publish",
  "passports:issue",
  "auctions:manage",
  "trading:negotiate",
  "trading:approve",
  "orders:read",
  "orders:fulfill",
  "invoices:read",
  "payments:read",
  "shipments:manage",
  "export_docs:manage",
  "analytics:read",
  "disputes:respond",
] as const;

export type BusinessPermission = (typeof BUSINESS_PERMISSIONS)[number];

export const ADMIN_PERMISSIONS = [
  "admin:dashboard:read",
  "admin:users:manage",
  "admin:sellers:verify",
  "admin:licenses:verify",
  "admin:gemstones:moderate",
  "admin:auctions:oversee",
  "admin:orders:oversee",
  "admin:disputes:resolve",
  "admin:audit_logs:read",
  "admin:settings:manage",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];
