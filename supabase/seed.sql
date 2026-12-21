-- Reference data only. No fabricated property inventory.

insert into public.markets (slug, name, short_name, description, is_primary, sort_order)
values
  ('yeida', 'YEIDA / Greater Noida', 'YEIDA', 'Primary market covering YEIDA, Yamuna Expressway, Greater Noida and the Jewar Airport region.', true, 1),
  ('dholera', 'Dholera', 'Dholera', 'Separate division for Dholera Smart City and the surrounding property market.', false, 2)
on conflict (slug) do update
set name = excluded.name,
    short_name = excluded.short_name,
    description = excluded.description,
    is_primary = excluded.is_primary,
    sort_order = excluded.sort_order;

insert into public.property_categories (slug, name, description, sort_order)
values
  ('residential-plots', 'Residential plots', 'Plotted residential land for home construction or long-term holding.', 1),
  ('commercial-plots', 'Commercial plots', 'Commercial land for retail, office or mixed-use development.', 2),
  ('flats', 'Residential flats / apartments', 'Apartments and flats with unit-level specifications.', 3),
  ('industrial-plots', 'Industrial plots', 'Industrial land with usage and infrastructure details where supplied.', 4),
  ('agricultural-land', 'Agricultural land', 'Agricultural land parcels with verified classification details where available.', 5)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    sort_order = excluded.sort_order;

insert into public.blog_categories (name, slug)
values
  ('Market updates', 'market-updates'),
  ('YEIDA', 'yeida'),
  ('Dholera', 'dholera'),
  ('Buyer guides', 'buyer-guides')
on conflict (slug) do nothing;

with yeida as (select id from public.markets where slug = 'yeida'),
     dholera as (select id from public.markets where slug = 'dholera')
insert into public.locations (market_id, kind, name, slug, summary, body, seo_title, seo_description, is_published, sort_order)
select yeida.id, v.kind::public.location_kind, v.name, v.slug, v.summary, v.body, v.seo_title, v.seo_description, true, v.sort_order
from yeida,
(
  values
    ('state', 'Uttar Pradesh', 'uttar-pradesh', 'State for the YEIDA and Greater Noida market.', 'Uttar Pradesh is the state covering Greater Noida, YEIDA and the Yamuna Expressway corridor.', 'Uttar Pradesh property | Anupam Properties', 'Browse YEIDA and Greater Noida property with Anupam Properties in Uttar Pradesh.', 1),
    ('city', 'Greater Noida', 'greater-noida', 'Primary office city and a core market for Anupam Properties.', 'Greater Noida is the primary operating city for Anupam Properties. The Greater Noida office is at 3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station. Buyers typically look at Greater Noida alongside YEIDA sectors and the Yamuna Expressway because these markets sit in the same broader corridor.', 'Property in Greater Noida | Anupam Properties', 'Explore Greater Noida property guidance from Anupam Properties, specialists in YEIDA and Yamuna Expressway real estate.', 2),
    ('city', 'Yamuna Expressway', 'yamuna-expressway', 'The expressway corridor linking Greater Noida with the YEIDA belt.', 'The Yamuna Expressway is the main transport spine for YEIDA sectors and the Jewar Airport region. Property conversations in this corridor usually involve sector plots, industrial land and longer-term investment interest. Availability, pricing and approvals must be confirmed for each listing.', 'Yamuna Expressway property | Anupam Properties', 'Find Yamuna Expressway property information and published listings from Anupam Properties.', 3),
    ('city', 'Jewar Airport region', 'jewar-airport-region', 'Airport-region locations around Jewar, discussed as part of the YEIDA market.', 'The Jewar Airport region is part of the YEIDA and Yamuna Expressway conversation. Anupam Properties treats this as a location cluster within the primary market, not as a separate invented inventory. Published listings appear here only when they are assigned to this location in the admin panel.', 'Jewar Airport region property | Anupam Properties', 'Read location information and published listings for the Jewar Airport region from Anupam Properties.', 4),
    ('city', 'Dankaur', 'dankaur', 'Dankaur is part of the wider YEIDA and Yamuna Expressway market.', 'Dankaur is included because it is frequently discussed with YEIDA and Yamuna Expressway property searches. This page publishes only verified location information and live inventory assigned in admin.', 'Property in Dankaur | Anupam Properties', 'Location information for Dankaur property searches with Anupam Properties.', 5),
    ('city', 'Tappal', 'tappal', 'Tappal is part of the wider YEIDA market conversation.', 'Tappal is included as a structured YEIDA-market location. Listings appear only after they are published and assigned to this location.', 'Property in Tappal | Anupam Properties', 'Location information for Tappal property searches with Anupam Properties.', 6),
    ('sector', 'YEIDA Sector 18', 'yeida-sector-18', 'Sector 18 is one of the YEIDA locations tracked on this website.', 'YEIDA Sector 18 is maintained as a structured location record. Use this page to review published properties assigned to Sector 18. Do not treat this page as a statement of availability, pricing or approvals.', 'YEIDA Sector 18 property | Anupam Properties', 'Published property listings and location information for YEIDA Sector 18.', 7),
    ('sector', 'YEIDA Sector 20', 'yeida-sector-20', 'Sector 20 is one of the YEIDA locations tracked on this website.', 'YEIDA Sector 20 is maintained as a structured location record for published inventory and location information.', 'YEIDA Sector 20 property | Anupam Properties', 'Published property listings and location information for YEIDA Sector 20.', 8),
    ('sector', 'YEIDA Sector 22D', 'yeida-sector-22d', 'Sector 22D is one of the YEIDA locations tracked on this website.', 'YEIDA Sector 22D is maintained as a structured location record for published inventory and location information.', 'YEIDA Sector 22D property | Anupam Properties', 'Published property listings and location information for YEIDA Sector 22D.', 9),
    ('sector', 'YEIDA Sector 21 / Film City', 'yeida-sector-21', 'Sector 21 / Film City is tracked as a YEIDA location.', 'YEIDA Sector 21, including the Film City reference used in local searches, is stored as a structured location. Published listings appear only when assigned here.', 'YEIDA Sector 21 property | Anupam Properties', 'Published property listings and location information for YEIDA Sector 21 / Film City.', 10),
    ('sector', 'YEIDA Sector 17', 'yeida-sector-17', 'Sector 17 is one of the YEIDA locations tracked on this website.', 'YEIDA Sector 17 is maintained as a structured location record for published inventory and location information.', 'YEIDA Sector 17 property | Anupam Properties', 'Published property listings and location information for YEIDA Sector 17.', 11)
) as v(kind, name, slug, summary, body, seo_title, seo_description, sort_order)
on conflict (market_id, slug) do update
set name = excluded.name,
    summary = excluded.summary,
    body = excluded.body,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    is_published = excluded.is_published,
    sort_order = excluded.sort_order;

with dholera as (select id from public.markets where slug = 'dholera')
insert into public.locations (market_id, kind, name, slug, summary, body, seo_title, seo_description, is_published, sort_order)
select dholera.id, v.kind::public.location_kind, v.name, v.slug, v.summary, v.body, v.seo_title, v.seo_description, true, v.sort_order
from dholera,
(
  values
    ('state', 'Gujarat', 'gujarat', 'State for the Dholera division.', 'Gujarat is the state for the Dholera Smart City market covered by Anupam Properties as a separate division.', 'Gujarat property | Anupam Properties', 'Dholera and Gujarat property information from Anupam Properties.', 1),
    ('city', 'Dholera', 'dholera', 'Dholera is a separate business division on this website.', 'Dholera Smart City is handled as a separate division from YEIDA. Listings, projects and enquiries stay isolated from the YEIDA market. Published inventory appears only after it is added and published in admin.', 'Dholera property | Anupam Properties', 'Dholera Smart City property information and published listings from Anupam Properties.', 2)
) as v(kind, name, slug, summary, body, seo_title, seo_description, sort_order)
on conflict (market_id, slug) do update
set name = excluded.name,
    summary = excluded.summary,
    body = excluded.body,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    is_published = excluded.is_published,
    sort_order = excluded.sort_order;
