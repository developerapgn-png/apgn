-- Visitor accounts created before Buy Property and property pages can be viewed.

create table if not exists public.visitor_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  source_path text not null,
  source_label text not null,
  property_slug text,
  property_title text,
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists visitor_leads_status_idx on public.visitor_leads (status, created_at desc);
create index if not exists visitor_leads_phone_idx on public.visitor_leads (phone, created_at desc);

drop trigger if exists visitor_leads_updated_at on public.visitor_leads;
create trigger visitor_leads_updated_at
  before update on public.visitor_leads
  for each row execute procedure public.set_updated_at();

alter table public.visitor_leads enable row level security;

drop policy if exists "Admin manage visitor leads" on public.visitor_leads;
create policy "Admin manage visitor leads" on public.visitor_leads
  for select using (public.is_admin());

drop policy if exists "Admin update visitor leads" on public.visitor_leads;
create policy "Admin update visitor leads" on public.visitor_leads
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete visitor leads" on public.visitor_leads;
create policy "Admin delete visitor leads" on public.visitor_leads
  for delete using (public.is_admin());

grant select, update, delete on public.visitor_leads to authenticated;
grant all on public.visitor_leads to service_role;
