-- Admin-managed site maps shown on /site-maps.

create table if not exists public.site_maps (
  id uuid primary key default gen_random_uuid(),
  heading text not null,
  description text,
  image_url text,
  image_public_id text,
  google_map_location text,
  cta_text text,
  cta_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists site_maps_sort_idx on public.site_maps (sort_order, created_at);

drop trigger if exists site_maps_updated_at on public.site_maps;
create trigger site_maps_updated_at
  before update on public.site_maps
  for each row execute procedure public.set_updated_at();

alter table public.site_maps enable row level security;

drop policy if exists "Public read published site maps" on public.site_maps;
create policy "Public read published site maps" on public.site_maps
  for select using (is_published = true);

drop policy if exists "Admin manage site maps" on public.site_maps;
create policy "Admin manage site maps" on public.site_maps
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.site_maps to anon, authenticated;
grant all on public.site_maps to service_role;
