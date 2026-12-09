-- CGX Phase 2D: Seller-Published Gemstone Listings & Live Broadcast Desk Sessions

create table if not exists public.seller_listings (
  id text primary key,
  business_id text not null,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  dealer_slug text not null,
  dealer_name text not null,
  dealer_initials text not null,
  name text not null,
  type text not null,
  weight text not null,
  price_usd numeric(12, 2) not null,
  origin text not null,
  grade text not null,
  lab_name text not null,
  passport text not null unique,
  sku text not null,
  dimensions_mm text not null default '',
  shape_and_cut text not null default 'Ceylon Oval Mixed Cut',
  clarity text not null default 'Eye-Clean (VVS)',
  unheated boolean not null default true,
  is_auction boolean not null default false,
  description text not null,
  image text not null,
  gallery_images text[] not null default array[]::text[],
  video_url text,
  status text not null default 'active' check (status in ('active', 'reserved', 'sold', 'archived')),
  bids integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_seller_listings_business on public.seller_listings (business_id, created_at desc);
create index if not exists idx_seller_listings_status on public.seller_listings (status, created_at desc);

alter table public.seller_listings enable row level security;

drop policy if exists "Active seller listings are publicly viewable" on public.seller_listings;
create policy "Active seller listings are publicly viewable"
  on public.seller_listings for select
  using (status = 'active' or owner_user_id = auth.uid());

drop policy if exists "Owners can insert own seller listings" on public.seller_listings;
create policy "Owners can insert own seller listings"
  on public.seller_listings for insert
  with check (owner_user_id = auth.uid());

drop policy if exists "Owners can update own seller listings" on public.seller_listings;
create policy "Owners can update own seller listings"
  on public.seller_listings for update
  using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());

grant usage on schema public to anon, authenticated, service_role;
grant all on table public.seller_listings to service_role;
grant select, insert, update, delete on table public.seller_listings to authenticated;
grant select on table public.seller_listings to anon;

notify pgrst, 'reload schema';
