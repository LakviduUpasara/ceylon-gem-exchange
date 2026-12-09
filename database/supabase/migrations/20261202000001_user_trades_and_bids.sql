-- CGX Phase 2C: Persistent Buyer Bids, Direct Trade Offers & Accepted Escrow Trades

create table if not exists public.user_trades (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bid', 'offer', 'buy_now')),
  gem_id text not null,
  gem_name text not null,
  gem_weight text not null,
  gem_image text not null,
  passport_id text not null,
  dealer_slug text not null,
  dealer_name text not null,
  ask_price_usd numeric(14, 4) not null,
  amount_usd numeric(14, 4) not null,
  counter_offer_usd numeric(14, 4),
  note text,
  status text not null check (
    status in (
      'leading',
      'outbid',
      'reverted',
      'pending_seller',
      'countered',
      'accepted',
      'escrow_paid',
      'cancelled'
    )
  ),
  stream_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_trades_user_created on public.user_trades (user_id, created_at desc);
create index if not exists idx_user_trades_gem on public.user_trades (gem_id);

alter table public.user_trades enable row level security;

drop policy if exists "Users can view own trades and bids" on public.user_trades;
create policy "Users can view own trades and bids"
  on public.user_trades for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own trades and bids" on public.user_trades;
create policy "Users can insert own trades and bids"
  on public.user_trades for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own trades and bids" on public.user_trades;
create policy "Users can update own trades and bids"
  on public.user_trades for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant usage on schema public to anon, authenticated, service_role;
grant all on table public.user_trades to service_role;
grant select, insert, update on table public.user_trades to authenticated;

notify pgrst, 'reload schema';
