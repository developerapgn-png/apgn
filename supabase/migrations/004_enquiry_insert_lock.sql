-- Public forms now insert through the server with the service role.
-- Direct anonymous inserts are no longer accepted.

drop policy if exists "Anyone can submit property enquiries" on public.property_enquiries;
drop policy if exists "Anyone can submit general enquiries" on public.general_enquiries;
drop policy if exists "Anyone can submit seller enquiries" on public.seller_enquiries;

revoke insert on public.property_enquiries from anon, authenticated;
revoke insert on public.general_enquiries from anon, authenticated;
revoke insert on public.seller_enquiries from anon, authenticated;
