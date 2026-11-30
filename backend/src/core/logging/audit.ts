export interface AuditLogEntry {
  actorId: string;
  businessId?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(entry: AuditLogEntry): Promise<void> {
  if (process.env.NODE_ENV !== "test") {
    console.info("[CGX Audit]", JSON.stringify(entry));
  }
}
