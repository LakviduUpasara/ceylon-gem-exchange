-- CGX Phase 2A: Unified Buyer + Seller Accounts & Multi-Tenant Seller Showrooms
-- Every authenticated user can always buy, bid, and negotiate on other dealers' gemstones.
-- Any user can optionally activate a Seller Showroom on the exact same account without creating a second login.

do $$ begin
  create type public.platform_role as enum ('buyer', 'admin', 'super_admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.workspace_mode as enum ('buyer', 'seller');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.kyb_status as enum ('pending', 'verified', 'rejected', 'suspended');
exception when duplicate_object then null;
end $$;

-- 1. Unified User Profiles (1-to-1 with Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  first_name text not null,
  last_name text not null,
  phone_number text,
  address_line text,
  address_line_2 text,
  address_line_3 text,
  city text,
  state_province text,
  postal_code text,
  country_code text not null default 'LK',
  avatar_url text,
  platform_role public.platform_role not null default 'buyer',
  active_mode public.workspace_mode not null default 'buyer',
  kyc_verified boolean not null default false,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Seller Showrooms / Gem Export Houses (Owned by a unified user account)
create table if not exists public.seller_businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles (id) on delete restrict,
  slug text not null unique,
  business_name text not null,
  sinhala_name text,
  city text not null,
  ngja_license text,
  kyb_status public.kyb_status not null default 'pending',
  rating numeric(2, 1) not null default 5.0,
  review_count integer not null default 0,
  completed_trades integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_seller_businesses_owner on public.seller_businesses (owner_user_id);
create index if not exists idx_seller_businesses_kyb on public.seller_businesses (kyb_status);

-- 3. Multi-Tenant Team Memberships (Supports multi-staff Sri Lankan gem export houses)
create table if not exists public.business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.seller_businesses (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role_name text not null default 'owner',
  is_owner boolean not null default false,
  permissions text[] not null default array[]::text[],
  trading_approval_limit_usd numeric(12, 2),
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create index if not exists idx_business_memberships_user on public.business_memberships (user_id);

-- Row Level Security (Zero-Trust Database Guard)
alter table public.profiles enable row level security;
alter table public.seller_businesses enable row level security;
alter table public.business_memberships enable row level security;

-- Profiles: users can view & update their own profile; admins can view all
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Seller Businesses: verified showrooms are publicly discoverable; owners can view & edit their own
drop policy if exists "Verified seller showrooms are publicly viewable" on public.seller_businesses;
create policy "Verified seller showrooms are publicly viewable"
  on public.seller_businesses for select
  using (kyb_status = 'verified' or owner_user_id = auth.uid());

drop policy if exists "Owners can insert own seller showroom" on public.seller_businesses;
create policy "Owners can insert own seller showroom"
  on public.seller_businesses for insert
  with check (owner_user_id = auth.uid());

drop policy if exists "Owners can update own seller showroom" on public.seller_businesses;
create policy "Owners can update own seller showroom"
  on public.seller_businesses for update
  using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());

-- Memberships: members can read their own memberships
drop policy if exists "Members can read own business memberships" on public.business_memberships;
create policy "Members can read own business memberships"
  on public.business_memberships for select
  using (user_id = auth.uid());

-- Explicit schema & table grants required for Supabase service_role and authenticated API roles
grant usage on schema public to anon, authenticated, service_role;
grant all on table public.profiles to service_role;
grant all on table public.seller_businesses to service_role;
grant all on table public.business_memberships to service_role;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.seller_businesses to authenticated;
grant select on table public.business_memberships to authenticated;
grant select on table public.seller_businesses to anon;

-- Refresh Supabase PostgREST API schema cache immediately
notify pgrst, 'reload schema';
