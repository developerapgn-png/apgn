-- Nest sector maps under parent category maps.

alter table public.site_maps
  add column if not exists parent_id uuid references public.site_maps (id) on delete cascade,
  add column if not exists slug text;

create index if not exists site_maps_parent_idx on public.site_maps (parent_id, sort_order);

create unique index if not exists site_maps_slug_idx on public.site_maps (slug)
  where slug is not null;
