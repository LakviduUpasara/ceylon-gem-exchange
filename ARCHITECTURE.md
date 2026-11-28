# CGX – Ceylon Gem Exchange Architecture

## 1. Architectural Pattern

CGX uses a **Modular Monolith Architecture** built on Next.js App Router. Feature domains are isolated under `src/features/<domain>/` with explicit boundaries between presentation, application use cases, domain rules/types, and infrastructure repositories.

## 2. System Architecture Diagram

```mermaid
flowchart TB
    User["International Buyers, Sellers & Admins"] --> CF["Cloudflare CDN & DNS"]
    CF --> Next["Next.js App Router (Cloudflare Workers via OpenNext)"]
    Next --> API["REST API /api/v1/* & Server Actions"]

    API --> Auth["Supabase Auth (Identity & JWT)"]
    API --> DB["PostgreSQL + RLS (Authoritative State & Atomic RPCs)"]
    API --> Realtime["Supabase Realtime (Confirmed Bid Broadcasts)"]
    API --> Storage["Supabase Private Storage (KYC & Payment Evidence)"]
    API --> LiveKit["LiveKit WebRTC (Live Auction Video/Audio)"]
    API --> Cloudinary["Cloudinary (Public Gemstone Media)"]
    API --> Resend["Resend (Transactional Email)"]
    API --> Turnstile["Cloudflare Turnstile (Bot Protection)"]

    Workers["Cloudflare Workers (Cron / Scheduled Jobs)"] --> DB
    Workers --> Resend
```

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

## 4. Direct Trading & Atomic Reservation Flow

```text
Listing → Buyer Offer → Negotiation → Final Agreement
  → Authorized Seller Approval (Single PostgreSQL Atomic Transaction:
      Approval + Inventory Reservation + Price Lock + Automated Buyer Cart)
  → Checkout → Order Creation → Payment → Shipment → Completion
```

## 5. Development Roadmap

1. **Phase 1 (Current):** Repository structure, design tokens, portal layouts, security boundaries, CI/CD, and documentation.
2. **Phase 2:** PostgreSQL core schema, RLS policies, Supabase Auth, and business onboarding.
3. **Phase 3:** Gemstone inventory, Digital Gem Passports, and public marketplace.
4. **Phase 4:** Direct trading engine, atomic reservations, cart, and checkout.
5. **Phase 5:** LiveKit video streaming + PostgreSQL authoritative live auctions.
6. **Phase 6:** International shipping, export documents, disputes, and admin moderation.
