# CGX – Ceylon Gem Exchange Architecture

## 1. Clear Top-Level Separated Architecture

CGX uses an **npm workspaces** layout with explicit top-level directories for effortless navigation and independent hosting:

```text
ceylon-gem-exchange/
├── frontend/          # @cgx/frontend — Next.js 16 App Router UI (Port 3000)
├── backend/           # @cgx/backend — Hono + TypeScript Clean Architecture REST API (Port 4000)
├── shared/            # @cgx/shared — Zod schemas, API contracts, roles/permissions, domain types
├── workers/           # @cgx/workers — Cloudflare Scheduled Workers (auctions, reservations, notifications)
├── database/          # Supabase PostgreSQL migrations, RLS policies, SQL functions, seed data
├── docs/              # Architecture, API, business rules, deployment & dev docs
├── tests/             # Cross-app E2E (Playwright) & security test suites
└── .github/workflows/ # CI/CD pipelines
```

### Why This Structure?
- **Crystal-Clear Navigation:** `frontend/` and `backend/` sit directly at the repository root.
- **Simple Independent Hosting:** Point your frontend host (Cloudflare/Vercel) at `frontend/` and your backend host (Cloudflare Workers/Railway/Render) at `backend/`.
- **Strict Security Boundary:** Privileged credentials (`SUPABASE_SERVICE_ROLE_KEY`, LiveKit, Cloudinary, Resend, Turnstile secrets) live **only** in `backend/` and can never leak into `frontend/`.
- **Zero Contract Drift:** `shared/` (`@cgx/shared`) exports the single source of truth for Zod schemas, TypeScript domain types, RBAC/Tenant permissions, and API envelopes.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    User["International Buyers, Sellers & Admins"] --> CF["Cloudflare CDN & DNS"]
    CF --> FE["frontend/ — Next.js 16 App Router (UI Portals)"]
    FE -- "HTTPS + Bearer JWT (/api/v1/*)" --> BE["backend/ — Hono TypeScript REST API"]

    BE --> Auth["Supabase Auth (JWT Verification)"]
    BE --> DB["database/supabase — PostgreSQL + RLS + Atomic RPCs"]
    BE --> Storage["Supabase Private Storage (KYC & Payment Evidence)"]
    BE --> LiveKit["LiveKit WebRTC (Live Auction Video/Audio)"]
    BE --> Cloudinary["Cloudinary (Public Gemstone Media)"]
    BE --> Resend["Resend (Transactional Email)"]
    BE --> Turnstile["Cloudflare Turnstile (Bot Protection)"]

    FE -. "Supabase Realtime (Confirmed Bid Broadcasts)" .-> DB
    Workers["workers/ — Cloudflare Scheduled Jobs"] --> DB
    Workers --> Resend
```

---

## 3. Conceptual Entity-Relationship Diagram

```mermaid
erDiagram
    PROFILES ||--o{ BUSINESS_MEMBERS : belongs_to
    BUSINESSES ||--o{ BUSINESS_MEMBERS : has
    BUSINESSES ||--o{ ROLES : defines
    BUSINESSES ||--o{ GEMSTONES : owns
    GEMSTONES ||--o| GEM_PASSPORTS : has
    GEMSTONES ||--o{ LISTINGS : listed_as
    LISTINGS ||--o{ TRADE_OFFERS : receives
    LISTINGS ||--o{ AUCTIONS : scheduled_in
    AUCTIONS ||--o{ AUCTION_BIDS : receives
    TRADE_OFFERS ||--o| RESERVATIONS : locks
    AUCTIONS ||--o| RESERVATIONS : locks
    RESERVATIONS ||--o| CART_ITEMS : populates
    CART_ITEMS }o--|| CARTS : belongs_to
    CARTS ||--o{ ORDERS : converts_to
    ORDERS ||--o{ PAYMENTS : settled_by
    ORDERS ||--o{ SHIPMENTS : fulfilled_by
```
