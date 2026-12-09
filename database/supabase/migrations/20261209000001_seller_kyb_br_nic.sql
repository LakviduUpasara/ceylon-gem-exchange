-- CGX Phase 2E: Seller Legal Verification (Sri Lankan Business Registration BR or Individual NIC)

alter table public.seller_businesses
  add column if not exists verification_type text not null default 'br' check (verification_type in ('br', 'nic')),
  add column if not exists br_number text,
  add column if not exists business_legal_type text,
  add column if not exists nic_number text,
  add column if not exists legal_full_name text;

grant all on table public.seller_businesses to service_role;
grant select, insert, update on table public.seller_businesses to authenticated;

notify pgrst, 'reload schema';
