import Link from "next/link";
import { bulkProperties, duplicateProperty, patchProperty } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SelectAll from "@/components/admin/SelectAll";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";

type Search = {
  q?: string;
  market?: string;
  category?: string;
  publish?: string;
  featured?: string;
  status?: string;
};

export default function AdminPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return (
    <AdminSuspense>
      <AdminPropertiesContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminPropertiesContent({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const [{ data }, { data: markets }, { data: categories }] = await Promise.all([
    supabase
      .from("properties")
      .select("id, title, slug, price, price_on_request, price_visible, publish_status, property_status, featured, updated_at, markets ( id, short_name ), property_categories ( id, name )")
      .order("updated_at", { ascending: false }),
    supabase.from("markets").select("id, short_name").order("sort_order"),
    supabase.from("property_categories").select("id, name").order("sort_order"),
  ]);

  const query = (params.q || "").toLowerCase();
  const rows = (data || []).filter((property: {
    title: string;
    publish_status: string;
    property_status: string;
    featured: boolean;
    markets?: { id?: string; short_name?: string } | { id?: string; short_name?: string }[] | null;
    property_categories?: { id?: string; name?: string } | { id?: string; name?: string }[] | null;
  }) => {
    const market = Array.isArray(property.markets) ? property.markets[0] : property.markets;
    const category = Array.isArray(property.property_categories) ? property.property_categories[0] : property.property_categories;
    if (query && !property.title.toLowerCase().includes(query)) return false;
    if (params.market && market?.id !== params.market) return false;
    if (params.category && category?.id !== params.category) return false;
    if (params.publish && property.publish_status !== params.publish) return false;
    if (params.status && property.property_status !== params.status) return false;
    if (params.featured === "yes" && !property.featured) return false;
    if (params.featured === "no" && property.featured) return false;
    return true;
  });

  const hasFilters = Boolean(params.q || params.market || params.category || params.publish || params.featured || params.status);
  const next = `/admin/properties?${new URLSearchParams(
    Object.entries(params).filter(([, value]) => Boolean(value)) as [string, string][],
  ).toString()}`.replace(/\?$/, "");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Properties"
        description="Add, edit, publish or hide property listings. You can also search, feature, mark sold, duplicate or delete listings from this page."
        actionHref="/admin/properties/new"
        actionLabel="Add property"
      />
      <p className="text-sm text-muted">{rows.length} {rows.length === 1 ? "listing" : "listings"} shown</p>

      <form className="grid gap-3 border border-line bg-card p-4 md:grid-cols-3 xl:grid-cols-6">
        <input className="field md:col-span-3 xl:col-span-2" name="q" placeholder="Search by title" defaultValue={params.q} />
        <select className="field" name="market" defaultValue={params.market || ""}>
          <option value="">All markets</option>
          {(markets || []).map((market: { id: string; short_name: string }) => (
            <option key={market.id} value={market.id}>{market.short_name}</option>
          ))}
        </select>
        <select className="field" name="category" defaultValue={params.category || ""}>
          <option value="">All property types</option>
          {(categories || []).map((category: { id: string; name: string }) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <select className="field" name="publish" defaultValue={params.publish || ""}>
          <option value="">Draft and live</option>
          <option value="published">On website</option>
          <option value="draft">Draft</option>
        </select>
        <select className="field" name="status" defaultValue={params.status || ""}>
          <option value="">Any status</option>
          <option value="available">Available</option>
          <option value="upcoming">Upcoming</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
        <select className="field" name="featured" defaultValue={params.featured || ""}>
          <option value="">Featured and regular</option>
          <option value="yes">Featured only</option>
          <option value="no">Not featured</option>
        </select>
        <div className="flex flex-wrap gap-2 md:col-span-3 xl:col-span-6">
          <button className="btn btn-dark" type="submit">Apply filters</button>
          {hasFilters ? <Link href="/admin/properties" className="btn btn-outline">Clear filters</Link> : null}
        </div>
      </form>

      <form id="bulk-properties" action={bulkProperties} className="flex flex-wrap gap-2">
        <input type="hidden" name="next" value={next} />
        <button className="btn btn-outline" name="intent" value="publish" type="submit">Show selected</button>
        <button className="btn btn-outline" name="intent" value="draft" type="submit">Hide selected</button>
        <button className="btn btn-outline" name="intent" value="feature" type="submit">Feature selected</button>
        <button className="btn btn-outline" name="intent" value="unfeature" type="submit">Unfeature selected</button>
        <button className="btn btn-outline" name="intent" value="available" type="submit">Mark available</button>
        <button className="btn btn-outline" name="intent" value="reserved" type="submit">Mark reserved</button>
        <button className="btn btn-outline" name="intent" value="sold" type="submit">Mark sold</button>
        <ConfirmSubmit
          className="btn btn-dark"
          name="intent"
          value="delete"
          message="Delete the selected properties? This cannot be undone."
        >
          Delete selected
        </ConfirmSubmit>
      </form>

      <div className="overflow-x-auto border border-line bg-card">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-soft/60">
              <th className="px-3 py-3"><SelectAll formId="bulk-properties" /></th>
              <th className="py-3">Title</th>
              <th>Market</th>
              <th>Type</th>
              <th>Price</th>
              <th>Status</th>
              <th className="pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((property: {
              id: string;
              title: string;
              slug: string;
              price: number | null;
              price_on_request: boolean;
              price_visible: boolean;
              publish_status: string;
              property_status: string;
              featured: boolean;
              markets?: { short_name?: string } | { short_name?: string }[] | null;
              property_categories?: { name?: string } | { name?: string }[] | null;
            }) => {
              const market = Array.isArray(property.markets) ? property.markets[0] : property.markets;
              const category = Array.isArray(property.property_categories) ? property.property_categories[0] : property.property_categories;
              return (
                <tr key={property.id} className="border-b border-line align-top">
                  <td className="px-3 py-3">
                    <input form="bulk-properties" type="checkbox" name="ids" value={property.id} />
                  </td>
                  <td className="py-3">
                    <Link href={`/admin/properties/${property.id}`} className="font-medium">{property.title}</Link>
                    <p className="text-xs text-muted">{property.featured ? "Featured · " : ""}{property.slug}</p>
                  </td>
                  <td className="py-3">{market?.short_name}</td>
                  <td className="py-3">{category?.name}</td>
                  <td className="py-3">{formatPrice(property.price, property.price_on_request, property.price_visible)}</td>
                  <td className="py-3">
                    <div className="flex flex-col gap-1">
                      <StatusPill value={property.publish_status} />
                      <StatusPill value={property.property_status} />
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/properties/${property.id}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">Edit</Link>
                      <form action={patchProperty}>
                        <input type="hidden" name="id" value={property.id} />
                        <input type="hidden" name="next" value={next} />
                        <input type="hidden" name="publish_status" value={property.publish_status === "published" ? "draft" : "published"} />
                        <button className="btn btn-outline min-h-9 px-3 py-1 text-xs" type="submit">
                          {property.publish_status === "published" ? "Hide" : "Show"}
                        </button>
                      </form>
                      <form action={patchProperty}>
                        <input type="hidden" name="id" value={property.id} />
                        <input type="hidden" name="next" value={next} />
                        <input type="hidden" name="featured" value={property.featured ? "false" : "true"} />
                        <button className="btn btn-outline min-h-9 px-3 py-1 text-xs" type="submit">
                          {property.featured ? "Unfeature" : "Feature"}
                        </button>
                      </form>
                      <form action={duplicateProperty}>
                        <input type="hidden" name="id" value={property.id} />
                        <button className="btn btn-outline min-h-9 px-3 py-1 text-xs" type="submit">Duplicate</button>
                      </form>
                      {property.publish_status === "published" ? (
                        <Link href={`/properties/${property.slug}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">View</Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td className="px-3 py-8 text-muted" colSpan={7}>No properties match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
