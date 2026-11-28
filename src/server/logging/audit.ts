import "server-only";

export interface AuditLogEntry {
  actorId: string;
  businessId?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata?: Record<string, unknown>;
}

/**
 * Records sensitive platform and business operations to the audit log.
 * Implementation will persist to PostgreSQL `audit_logs` in Phase 2.
 */
export async function recordAuditLog(entry: AuditLogEntry): Promise<void> {
  if (process.env.NODE_ENV === "development") {
    console.info("[CGX Audit]", JSON.stringify(entry));
  }
}
