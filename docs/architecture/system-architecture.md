# System Architecture

CGX is structured as a **Modular Monolith** deployed on Cloudflare Workers via `@opennextjs/cloudflare`, backed by Supabase (PostgreSQL, Auth, Realtime, Storage) and specialized external providers (LiveKit, Cloudinary, Resend, Cloudflare Turnstile, Sentry).

## Portal Separation
- `(public)`: SSR/ISR-capable SEO pages (Marketplace, Gemstones, Auctions, Dealers, Gem Passport).
- `(auth)`: Login, Registration, Password Recovery, Email Verification.
- `buyer`: Authenticated buyer workspace (`noindex`).
- `seller/[businessId]`: Multi-tenant seller & team workspace (`noindex`).
- `admin`: Centralized platform administration (`noindex`).

## API Conventions (`/api/v1/*`)
All Route Handlers follow a 6-step pipeline:
1. Authenticate request via `getAuthenticatedSession()`.
2. Validate request payload with Zod.
3. Authorize platform role or tenant permission.
4. Execute feature application use case.
5. Return standardized `apiSuccess` or `apiError` JSON envelope.
6. Record sensitive operations via `recordAuditLog()`.
