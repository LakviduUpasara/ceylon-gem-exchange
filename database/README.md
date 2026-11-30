# CGX Database Layer (`database/`)

Centralized PostgreSQL & Supabase schema definitions, migrations, RLS policies, SQL functions, and seed data.

```text
database/
└── supabase/
    ├── config.toml        # Local Supabase CLI project config
    ├── migrations/        # Sequential PostgreSQL migrations & RLS policies
    ├── functions/         # Supabase Edge Functions (if needed)
    ├── tests/             # pgTAP / concurrency & RLS tests
    └── seed.sql           # Safe local development seed data
```

## Rules
- All tables must enable Row Level Security (RLS).
- Financial amounts use `numeric(14,2)` paired with explicit ISO 4217 currency codes.
- Trading approval + inventory reservation + buyer cart creation execute inside a single atomic PostgreSQL function.
- Authoritative auction bids execute with row-level locking (`SELECT ... FOR UPDATE`).
