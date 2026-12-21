-- Anupam Properties schema
-- Apply in the Supabase SQL editor or via the Supabase CLI.

create extension if not exists "pgcrypto";

create type public.market_slug as enum ('yeida', 'dholera');
create type public.location_kind as enum ('state', 'city', 'sector', 'locality');
create type public.property_status as enum ('available', 'upcoming', 'reserved', 'sold');
create type public.publish_status as enum ('draft', 'published');
create type public.enquiry_status as enum ('new', 'contacted', 'interested', 'follow_up', 'closed');
create type public.enquiry_kind as enum ('property', 'general', 'seller');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'admin' check (role = 'admin'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.markets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text not null,
  description text,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets (id) on delete restrict,
  parent_id uuid references public.locations (id) on delete set null,
  kind public.location_kind not null,
  name text not null,
  slug text not null,
  summary text,
  body text,
  seo_title text,
  seo_description text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (market_id, slug)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets (id) on delete restrict,
  location_id uuid references public.locations (id) on delete set null,
  name text not null,
  slug text not null unique,
  developer_name text,
  description text,
  status text,
  rera_number text,
  logo_url text,
  logo_public_id text,
  cover_image_url text,
  cover_image_public_id text,
  seo_title text,
  seo_description text,
  publish_status public.publish_status not null default 'draft',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  url text not null,
  public_id text,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets (id) on delete restrict,
  category_id uuid not null references public.property_categories (id) on delete restrict,
  location_id uuid references public.locations (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text,
  short_description text,
  price numeric(14, 2),
  price_on_request boolean not null default false,
  price_visible boolean not null default true,
  area_value numeric(12, 2),
  area_unit text,
  bedrooms integer,
  property_status public.property_status not null default 'available',
  publish_status public.publish_status not null default 'draft',
  featured boolean not null default false,
  amenities text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,
  map_url text,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  url text not null,
  public_id text,
  alt text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.blogs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.blog_categories (id) on delete set null,
  market_id uuid references public.markets (id) on delete set null,
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  featured_image_url text,
  featured_image_public_id text,
  author_name text,
  published_at timestamptz,
  publish_status public.publish_status not null default 'draft',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_enquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties (id) on delete set null,
  property_title text,
  location_name text,
  category_name text,
  market_slug text,
  name text not null,
  phone text not null,
  email text,
  budget text,
  message text,
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.general_enquiries (
  id uuid primary key default gen_random_uuid(),
  market_slug text,
  name text not null,
  phone text not null,
  email text,
  subject text,
  message text not null,
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.seller_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  property_type text not null,
  location text not null,
  area text,
  expected_price text,
  description text,
  photo_urls text[] not null default '{}',
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_kind public.enquiry_kind not null,
  enquiry_id uuid not null,
  note text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'Anupam Properties',
  tagline text not null default 'Your Dreams, Our Mission',
  logo_url text not null default '/logo.jpg',
  email text not null default 'anupamproperty2024@gmail.com',
  whatsapp_number text not null default '+91 8860736000',
  phones text[] not null default array['+91 8860586000', '+91 8860736000', '+91 9911576000', '+91 9911896000'],
  primary_office_label text not null default 'Greater Noida — Primary office',
  primary_office_address text not null default '3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station, Greater Noida, Uttar Pradesh – 201308.',
  secondary_office_label text not null default 'Faridabad — Additional office',
  secondary_office_address text not null default 'F-74, Sector 88, Near St. Peter School, Neharpar, Greater Faridabad, Haryana.',
  primary_maps_url text,
  secondary_maps_url text,
  primary_maps_embed_url text,
  secondary_maps_embed_url text,
  social_links jsonb not null default '{}'::jsonb,
  business_hours text,
  footer_text text,
  established_year integer not null default 2005,
  updated_at timestamptz not null default now()
);

create index properties_market_idx on public.properties (market_id);
create index properties_category_idx on public.properties (category_id);
create index properties_location_idx on public.properties (location_id);
create index properties_publish_idx on public.properties (publish_status, featured);
create index properties_price_idx on public.properties (price);
create index properties_area_idx on public.properties (area_value);
create index properties_status_idx on public.properties (property_status);
create index locations_market_idx on public.locations (market_id, kind);
create index projects_market_idx on public.projects (market_id, publish_status);
create index blogs_publish_idx on public.blogs (publish_status, published_at desc);
create index property_enquiries_status_idx on public.property_enquiries (status, created_at desc);
create index general_enquiries_status_idx on public.general_enquiries (status, created_at desc);
create index seller_enquiries_status_idx on public.seller_enquiries (status, created_at desc);
create index enquiry_notes_lookup_idx on public.enquiry_notes (enquiry_kind, enquiry_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger markets_updated_at before update on public.markets for each row execute procedure public.set_updated_at();
create trigger categories_updated_at before update on public.property_categories for each row execute procedure public.set_updated_at();
create trigger locations_updated_at before update on public.locations for each row execute procedure public.set_updated_at();
create trigger projects_updated_at before update on public.projects for each row execute procedure public.set_updated_at();
create trigger properties_updated_at before update on public.properties for each row execute procedure public.set_updated_at();
create trigger blogs_updated_at before update on public.blogs for each row execute procedure public.set_updated_at();
create trigger property_enquiries_updated_at before update on public.property_enquiries for each row execute procedure public.set_updated_at();
create trigger general_enquiries_updated_at before update on public.general_enquiries for each row execute procedure public.set_updated_at();
create trigger seller_enquiries_updated_at before update on public.seller_enquiries for each row execute procedure public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.markets enable row level security;
alter table public.property_categories enable row level security;
alter table public.locations enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blogs enable row level security;
alter table public.property_enquiries enable row level security;
alter table public.general_enquiries enable row level security;
alter table public.seller_enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.site_settings enable row level security;

create policy "Public read markets" on public.markets for select using (true);
create policy "Admin write markets" on public.markets for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read categories" on public.property_categories for select using (true);
create policy "Admin write categories" on public.property_categories for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published locations" on public.locations for select using (is_published = true or public.is_admin());
create policy "Admin write locations" on public.locations for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published projects" on public.projects for select using (publish_status = 'published' or public.is_admin());
create policy "Admin write projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published project images" on public.project_images
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.projects
      where projects.id = project_images.project_id
        and projects.publish_status = 'published'
    )
  );
create policy "Admin write project images" on public.project_images for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published properties" on public.properties for select using (publish_status = 'published' or public.is_admin());
create policy "Admin write properties" on public.properties for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published property images" on public.property_images
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.properties
      where properties.id = property_images.property_id
        and properties.publish_status = 'published'
    )
  );
create policy "Admin write property images" on public.property_images for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read blog categories" on public.blog_categories for select using (true);
create policy "Admin write blog categories" on public.blog_categories for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published blogs" on public.blogs for select using (publish_status = 'published' or public.is_admin());
create policy "Admin write blogs" on public.blogs for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read site settings" on public.site_settings for select using (true);
create policy "Admin write site settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can submit property enquiries" on public.property_enquiries for insert with check (true);
create policy "Admin manage property enquiries" on public.property_enquiries for select using (public.is_admin());
create policy "Admin update property enquiries" on public.property_enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy "Admin delete property enquiries" on public.property_enquiries for delete using (public.is_admin());

create policy "Anyone can submit general enquiries" on public.general_enquiries for insert with check (true);
create policy "Admin manage general enquiries" on public.general_enquiries for select using (public.is_admin());
create policy "Admin update general enquiries" on public.general_enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy "Admin delete general enquiries" on public.general_enquiries for delete using (public.is_admin());

create policy "Anyone can submit seller enquiries" on public.seller_enquiries for insert with check (true);
create policy "Admin manage seller enquiries" on public.seller_enquiries for select using (public.is_admin());
create policy "Admin update seller enquiries" on public.seller_enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy "Admin delete seller enquiries" on public.seller_enquiries for delete using (public.is_admin());

create policy "Admin manage enquiry notes" on public.enquiry_notes for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins read own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "Admins update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

insert into public.site_settings (id) values (1)
on conflict (id) do nothing;
