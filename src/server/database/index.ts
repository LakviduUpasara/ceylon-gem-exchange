import "server-only";

/**
 * Server-side database boundary and RPC helpers.
 * Transactional PostgreSQL functions (e.g. inventory reservation, bid placement)
 * will be exposed through typed wrappers here.
 */
export const DATABASE_SCHEMA_VERSION = "0.1.0";
