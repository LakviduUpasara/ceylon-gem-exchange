# CGX – Ceylon Gem Exchange

**Connecting Ceylon Gems to the World.**  
Developed by **FUTUREYS**.

CGX is a global multi-vendor physical gemstone marketplace connecting Sri Lankan gemstone dealers, suppliers, exporters, collectors, and international buyers.

> **Disclaimer:** CGX is a physical gemstone trading marketplace, not a securities exchange or investment platform.

---

## Top-Level Project Structure (Clear Frontend / Backend Split)

```text
ceylon-gem-exchange/
├── frontend/          # Next.js 16 UI (Public, Auth, Buyer, Seller, Admin Portals)
├── backend/           # Hono + TypeScript REST API (/api/v1/*)
├── shared/            # @cgx/shared — Shared Zod schemas, API contracts, types, permissions
├── workers/           # Cloudflare Scheduled Workers (auctions, reservations, notifications)
├── database/          # Supabase PostgreSQL migrations, RLS policies, SQL RPCs, seed.sql
├── docs/              # Architecture, API, business rules, deployment & dev guides
└── tests/             # Cross-app E2E (Playwright) & security tests
```

---

## Independent Hosting Ready

| Target | Root Directory | Dev Port | Build Command | Recommended Host |
| --- | --- | --- | --- | --- |
| **Frontend** | `frontend/` | `3000` | `npm run build:frontend` (or `npm run cf:build:frontend`) | Cloudflare Workers / Vercel |
| **Backend API** | `backend/` | `4000` | `npm run build:backend` | Cloudflare Workers / Railway / Render / VPS |
| **Workers** | `workers/` | — | Cloudflare Wrangler | Cloudflare Cron Workers |
| **Database** | `database/` | `54322` | Supabase CLI migrations | Supabase PostgreSQL |

---

## Local Development

### Prerequisites
- Node.js 22+
- npm 10+

### Setup
1. Copy environment templates:
   - `frontend/.env.example` → `frontend/.env.local`
   - `backend/.env.example` → `backend/.env`
2. Install all workspace dependencies from the repository root:
   ```bash
   npm install
   ```
3. Run **both** Frontend (`http://localhost:3000`) and Backend (`http://localhost:4000`) together:
   ```bash
   npm run dev
   ```
   Or run individually:
   ```bash
   npm run dev:frontend   # Next.js UI on http://localhost:3000
   npm run dev:backend    # Hono API on http://localhost:4000/api/v1/health
   ```

### Verification Commands
```bash
npm run lint        # ESLint across shared, backend, and frontend
npm run typecheck   # TypeScript strict checks across all workspaces
npm run test:unit   # Vitest unit tests (backend + frontend)
npm run build       # Production build (backend + frontend)
```

---

## Documentation
- [Architecture Overview](./ARCHITECTURE.md)
- [System Architecture](./docs/architecture/system-architecture.md)
- [Database Architecture](./docs/architecture/database-architecture.md)
- [Authentication Architecture](./docs/architecture/authentication.md)
- [Authorization & Multi-Tenancy](./docs/architecture/authorization.md)
- [Security Architecture](./docs/architecture/security.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)
