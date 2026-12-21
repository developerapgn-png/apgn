-- Private admin settings. This table is not publicly readable.

create table if not exists public.private_settings (
  id integer primary key default 1 check (id = 1),
  enquiry_alert_email text not null default 'developer.apgn@gmail.com',
  updated_at timestamptz not null default now()
);

alter table public.private_settings enable row level security;

drop policy if exists "Admin read private settings" on public.private_settings;
drop policy if exists "Admin write private settings" on public.private_settings;

create policy "Admin read private settings"
  on public.private_settings for select
  using (public.is_admin());

create policy "Admin write private settings"
  on public.private_settings for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists private_settings_updated_at on public.private_settings;
create trigger private_settings_updated_at
before update on public.private_settings
for each row execute procedure public.set_updated_at();

insert into public.private_settings (id, enquiry_alert_email)
values (1, 'developer.apgn@gmail.com')
on conflict (id) do nothing;

grant select, insert, update, delete on public.private_settings to authenticated;
grant all on public.private_settings to service_role;
