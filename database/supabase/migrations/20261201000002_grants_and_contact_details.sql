-- CGX Phase 2B: Fix PostgreSQL Role Grants & Add First-Time Contact/Onboarding Columns
-- Run this in Supabase SQL Editor so service_role & authenticated roles can access CGX tables
-- and store verified phone numbers & delivery addresses for first-time sign-ins.

alter table public.profiles
  add column if not exists phone_number text,
  add column if not exists address_line text,
  add column if not exists address_line_2 text,
  add column if not exists address_line_3 text,
  add column if not exists city text,
  add column if not exists state_province text,
  add column if not exists postal_code text,
  add column if not exists onboarding_completed boolean not null default false;

-- Explicit schema & table grants required for Supabase service_role and authenticated API roles
grant usage on schema public to anon, authenticated, service_role;

grant all on table public.profiles to service_role;
grant all on table public.seller_businesses to service_role;
grant all on table public.business_memberships to service_role;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.seller_businesses to authenticated;
grant select on table public.business_memberships to authenticated;
grant select on table public.seller_businesses to anon;

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
