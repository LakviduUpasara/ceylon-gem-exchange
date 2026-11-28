# Security Architecture

- **Transport & Edge:** Cloudflare CDN, WAF, DNS, and Turnstile.
- **Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Robots-Tag: noindex, nofollow` on private portals via `src/proxy.ts`.
- **Credential Isolation:** `SUPABASE_SERVICE_ROLE_KEY`, `LIVEKIT_API_SECRET`, `CLOUDINARY_API_SECRET`, and `RESEND_API_KEY` are strictly server-only (`src/config/env.ts`).
- **Audit Logging:** Sensitive admin, verification, trading, and permission changes are recorded via `recordAuditLog()`.
