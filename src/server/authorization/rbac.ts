import "server-only";

import type { PlatformRole, AdminPermission } from "@/config/permissions.config";
import type { AuthenticatedSession } from "@/server/auth/session";

const ADMIN_ROLE_MAP: Record<PlatformRole, readonly AdminPermission[]> = {
  guest: [],
  buyer: [],
  seller_member: [],
  seller_owner: [],
  moderator: ["admin:dashboard:read", "admin:gemstones:moderate", "admin:disputes:resolve"],
  admin: [
    "admin:dashboard:read",
    "admin:users:manage",
    "admin:sellers:verify",
    "admin:licenses:verify",
    "admin:gemstones:moderate",
    "admin:auctions:oversee",
    "admin:orders:oversee",
    "admin:disputes:resolve",
    "admin:audit_logs:read",
  ],
  super_admin: [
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
  ],
};

export function hasPlatformRole(
  session: AuthenticatedSession | null,
  allowedRoles: readonly PlatformRole[]
): boolean {
  if (!session) return false;
  return allowedRoles.includes(session.platformRole);
}

export function hasAdminPermission(
  session: AuthenticatedSession | null,
  permission: AdminPermission
): boolean {
  if (!session) return false;
  return ADMIN_ROLE_MAP[session.platformRole].includes(permission);
}
