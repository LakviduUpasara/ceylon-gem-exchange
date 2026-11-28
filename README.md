# CGX – Ceylon Gem Exchange

**Connecting Ceylon Gems to the World.**  
Developed by **FUTUREYS**.

CGX is a global multi-vendor physical gemstone marketplace connecting Sri Lankan gemstone dealers, suppliers, exporters, collectors, and international buyers.

> **Disclaimer:** CGX is a physical gemstone trading marketplace, not a securities exchange or investment platform.

---

## Project Status

**Current Phase:** Phase 1 — Architecture & Folder Structure Initialization (Foundation Complete)

### Implemented in Phase 1
- Next.js 16 App Router foundation with TypeScript strict mode and Tailwind CSS v4
- Multi-portal route architecture (`(public)`, `(auth)`, `buyer`, `seller/[businessId]`, `admin`)
- Centralized CGX design system tokens (`src/styles/tokens.css`, `theme.css`)
- Environment validation (`src/config/env.ts`) and `.env.example`
- Supabase client boundaries (`client.ts`, `server.ts`, `admin.ts`)
- Server-side authorization & multi-tenant guard foundations (`src/server/authorization/`)
- Versioned API response utilities & health endpoint (`GET /api/v1/health`)
- 37 modular monolith feature scaffolds (`src/features/*`)
- Cloudflare Workers deployment configuration (`open-next.config.ts`, `wrangler.jsonc`)
- Testing setup (Vitest, React Testing Library, Playwright) and GitHub Actions CI/CD

### Planned for Subsequent Phases
- Database schema migrations & Row Level Security (RLS) policies
- Supabase Auth flows & Turnstile bot protection
- Marketplace listings, Gem Passports, and Cloudinary media pipelines
- Atomic direct trading & reservation engine
- LiveKit + PostgreSQL + Supabase Realtime live auctions
- Checkout, invoicing (React PDF), shipments, and export workflows

---

## Local Development

### Prerequisites
- Node.js 22+
- npm 10+

### Setup
1. Copy `.env.example` to `.env.local` and fill in your credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Verification Commands
```bash
npm run lint        # Run ESLint
npm run typecheck   # Run TypeScript compiler check
npm run test:unit   # Run Vitest unit tests
npm run build       # Build Next.js production bundle
```

---

## Documentation Index
- [Architecture Overview](./ARCHITECTURE.md)
- [System Architecture](./docs/architecture/system-architecture.md)
- [Database Architecture](./docs/architecture/database-architecture.md)
- [Authentication Architecture](./docs/architecture/authentication.md)
- [Authorization & Multi-Tenancy](./docs/architecture/authorization.md)
- [Security Architecture](./docs/architecture/security.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)
