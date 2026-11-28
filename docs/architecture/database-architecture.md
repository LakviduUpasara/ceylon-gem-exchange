# Database Architecture

## Design Principles
- PostgreSQL 15+ via Supabase with normalized relational schemas.
- UUID primary keys (`pgcrypto` / `gen_random_uuid()`).
- Explicit `timestamptz` UTC timestamps on all tables.
- Exact `numeric(14,2)` financial amounts paired with ISO 4217 currency codes.
- Row Level Security (RLS) enabled on all user- and tenant-scoped tables.
- Atomic PostgreSQL functions (`SECURITY DEFINER` where required, with strict caller checks) for:
  - Trading approval + inventory reservation + cart item creation.
  - Authoritative auction bid placement with row-level locking (`SELECT ... FOR UPDATE`).

## Migration Strategy
All schema changes are tracked sequentially in `supabase/migrations/` and tested against local Supabase before promotion to staging and production.
