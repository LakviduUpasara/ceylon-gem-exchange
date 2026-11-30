# System Architecture

CGX cleanly separates the presentation layer (`frontend/`) from the API & business logic layer (`backend/`), sharing typed contracts via `shared/` (`@cgx/shared`).

## Frontend (`frontend/`)
- **Framework:** Next.js 16 App Router (Cloudflare Workers compatible via `@opennextjs/cloudflare`, or Vercel/Node.js).
- **Portals:** `(public)`, `(auth)`, `buyer`, `seller/[businessId]`, `admin`.
- **API Communication:** All business data mutations and protected queries go through `frontend/src/lib/api/client.ts` targeting `NEXT_PUBLIC_API_URL` (`backend/`).
- **Zero Backend Secrets:** Never imports `SUPABASE_SERVICE_ROLE_KEY` or backend provider secrets.

## Backend (`backend/`)
- **Framework:** Hono + TypeScript (runs natively on Node.js locally and Cloudflare Workers in production).
- **Clean Architecture Modules (`backend/src/modules/<domain>/`):**
  - `*.routes.ts` — HTTP routing & middleware binding
  - `application/` — Use cases & orchestration
  - `domain/` — Business rules, entities, policies (e.g., `trading-approval.policy.ts`)
  - `infrastructure/` — Database repositories & third-party adapters
- **Standard API Pipeline (`/api/v1/*`):**
  1. Authenticate Bearer JWT (`optionalAuthMiddleware` / `requireAuthMiddleware`).
  2. Validate input with `@cgx/shared` Zod schemas.
  3. Enforce RBAC (`rbac.middleware.ts`) and Multi-Tenant workspace guards (`tenant.middleware.ts`).
  4. Execute domain use case.
  5. Return standardized `apiSuccess` / `apiError` JSON envelope.
  6. Record sensitive mutations via `recordAuditLog()`.
