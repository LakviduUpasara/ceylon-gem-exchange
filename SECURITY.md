# Security Policy — CGX (Ceylon Gem Exchange)

## Security Principles

- **Identity:** Managed exclusively by Supabase Auth. Never implement custom password storage.
- **Multi-Tenant Isolation:** Every business-scoped operation must verify active membership and granular permissions on the server (`src/server/authorization/tenant.ts`) and via PostgreSQL Row Level Security (RLS).
- **Private Media Segregation:** KYC documents, trade licenses, and payment evidence must be stored in private Supabase Storage buckets and accessed only via short-lived signed URLs.
- **Financial & Auction Integrity:** Inventory reservations, trading approvals, and auction bids must execute in atomic PostgreSQL transactions.
- **Secrets Management:** Never commit `.env.local` or real credentials. Service-role keys must remain in server-only modules.

## Reporting a Vulnerability

If you discover a security vulnerability, please report it privately to the FUTUREYS security team rather than opening a public issue.
