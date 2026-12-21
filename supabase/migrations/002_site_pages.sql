create table if not exists public.site_pages (
  id text primary key,
  slug text not null unique,
  path text not null,
  name text not null,
  nav_label text,
  show_in_nav boolean not null default false,
  nav_order integer not null default 0,
  eyebrow text,
  title text not null,
  description text,
  body text,
  hero_image_url text,
  seo_title text,
  seo_description text,
  extras jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_pages enable row level security;

create policy "Public read site pages" on public.site_pages for select using (true);
create policy "Admin write site pages" on public.site_pages for all using (public.is_admin()) with check (public.is_admin());

create trigger site_pages_updated_at before update on public.site_pages
for each row execute procedure public.set_updated_at();
