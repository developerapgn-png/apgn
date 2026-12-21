-- API roles need table privileges. RLS still controls which rows each role can use.
-- This is required when new tables are not granted automatically.

grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.markets,
  public.property_categories,
  public.locations,
  public.projects,
  public.project_images,
  public.properties,
  public.property_images,
  public.blog_categories,
  public.blogs,
  public.site_settings,
  public.site_pages
to anon, authenticated;

grant insert on
  public.property_enquiries,
  public.general_enquiries,
  public.seller_enquiries
to anon, authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.markets,
  public.property_categories,
  public.locations,
  public.projects,
  public.project_images,
  public.properties,
  public.property_images,
  public.blog_categories,
  public.blogs,
  public.property_enquiries,
  public.general_enquiries,
  public.seller_enquiries,
  public.enquiry_notes,
  public.site_settings,
  public.site_pages
to authenticated;

grant all on
  public.profiles,
  public.markets,
  public.property_categories,
  public.locations,
  public.projects,
  public.project_images,
  public.properties,
  public.property_images,
  public.blog_categories,
  public.blogs,
  public.property_enquiries,
  public.general_enquiries,
  public.seller_enquiries,
  public.enquiry_notes,
  public.site_settings,
  public.site_pages
to service_role;

grant usage, select on all sequences in schema public to authenticated, service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
