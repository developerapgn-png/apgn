import { deleteLocation, deleteMarket, saveLocation, saveMarket, toggleLocationPublished } from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SlugField from "@/components/admin/SlugField";
import { requireAdmin } from "@/lib/auth";

export default function AdminLocationsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; market?: string; q?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminLocationsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminLocationsContent({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; market?: string; q?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const [{ data: markets }, { data: locations }] = await Promise.all([
    supabase.from("markets").select("*").order("sort_order"),
    supabase.from("locations").select("*, markets ( short_name )").order("sort_order"),
  ]);
  const editing = (locations || []).find((location: { id: string }) => location.id === params.edit);
  const editingMarket = (markets || []).find((market: { id: string }) => market.id === params.market);
  const query = (params.q || "").toLowerCase();
  const visibleLocations = (locations || []).filter((location: { name: string; slug: string }) => {
    if (!query) return true;
    return location.name.toLowerCase().includes(query) || location.slug.toLowerCase().includes(query);
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Areas and sectors"
        description="These names appear when staff add a listing and when buyers filter the website. Add a city, sector or locality here."
      />
      <AdminHowTo
        steps={[
          "Use the location form to add a sector or city.",
          "Choose the market, type the name, then save.",
          "Hide a location if it should not appear on the website.",
        ]}
      />

      <form action={saveMarket} className="card grid gap-3 p-5 md:grid-cols-2">
        <h2 className="text-xl font-semibold md:col-span-2">{editingMarket ? "Edit market" : "Add market"}</h2>
        {editingMarket ? <input type="hidden" name="id" value={editingMarket.id} /> : null}
        <label>
          <span className="mb-1 block text-sm font-medium">Market name</span>
          <input className="field" name="name" required defaultValue={editingMarket?.name || ""} />
        </label>
        <SlugField sourceName="name" defaultValue={editingMarket?.slug} prefix="/" />
        <label>
          <span className="mb-1 block text-sm font-medium">Short name</span>
          <input className="field" name="short_name" required defaultValue={editingMarket?.short_name || ""} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Display order</span>
          <input className="field" name="sort_order" defaultValue={editingMarket?.sort_order ?? ""} />
        </label>
        <label className="md:col-span-2">
          <span className="mb-1 block text-sm font-medium">Short description</span>
          <textarea className="field" name="description" defaultValue={editingMarket?.description || ""} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_primary" defaultChecked={Boolean(editingMarket?.is_primary)} />
          Primary market
        </label>
        <AdminSubmitButton className="btn btn-gold">Save market</AdminSubmitButton>
      </form>

      <ul className="space-y-3">
        {(markets || []).map((market: { id: string; name: string; slug: string; short_name: string; is_primary: boolean }) => (
          <li key={market.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{market.name}</p>
              <p className="text-sm text-muted">
                {market.short_name} · {market.slug}
                {market.is_primary ? " · primary" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <a href={`/admin/locations?market=${market.id}`} className="btn btn-outline">Edit</a>
              <form action={deleteMarket}>
                <input type="hidden" name="id" value={market.id} />
                <ConfirmSubmit className="btn btn-outline" message="Delete this market?">Delete</ConfirmSubmit>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <form action={saveLocation} className="card grid gap-3 p-5 md:grid-cols-2">
        <h2 className="text-xl font-semibold md:col-span-2">{editing ? "Edit location" : "Add location"}</h2>
        {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
        <label>
          <span className="mb-1 block text-sm font-medium">Market</span>
          <select className="field" name="market_id" required defaultValue={editing?.market_id || ""}>
            {(markets || []).map((market: { id: string; name: string }) => (
              <option key={market.id} value={market.id}>{market.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Location type</span>
          <select className="field" name="kind" required defaultValue={editing?.kind || "city"}>
            <option value="state">State</option>
            <option value="city">City</option>
            <option value="sector">Sector</option>
            <option value="locality">Locality</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Parent location</span>
          <select className="field" name="parent_id" defaultValue={editing?.parent_id || ""}>
            <option value="">No parent</option>
            {(locations || []).map((location: { id: string; name: string }) => (
              <option key={location.id} value={location.id}>{location.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Location name</span>
          <input className="field" name="name" required defaultValue={editing?.name || ""} />
        </label>
        <SlugField sourceName="name" defaultValue={editing?.slug} prefix="/" />
        <label>
          <span className="mb-1 block text-sm font-medium">Display order</span>
          <input className="field" name="sort_order" defaultValue={editing?.sort_order ?? ""} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={editing ? editing.is_published : true} />
          Show on website
        </label>
        <label className="md:col-span-2">
          <span className="mb-1 block text-sm font-medium">Short summary</span>
          <textarea className="field" name="summary" defaultValue={editing?.summary || ""} />
        </label>
        <div className="md:col-span-2">
          <span className="mb-1 block text-sm font-medium">Location page text</span>
          <RichTextEditor key={editing?.id || "new-location"} name="body" defaultValue={editing?.body} helpKind="location" />
        </div>
        <label>
          <span className="mb-1 block text-sm font-medium">Search title (optional)</span>
          <input className="field" name="seo_title" defaultValue={editing?.seo_title || ""} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Search description (optional)</span>
          <input className="field" name="seo_description" defaultValue={editing?.seo_description || ""} />
        </label>
        <AdminSubmitButton className="btn btn-gold">Save location</AdminSubmitButton>
      </form>

      <form className="grid gap-3 md:grid-cols-[1fr_auto]" data-admin-skip-toast="true">
        <input className="field" name="q" placeholder="Search locations" defaultValue={params.q} />
        <AdminSubmitButton className="btn btn-dark" skipToast>Search</AdminSubmitButton>
      </form>

      <ul className="space-y-3">
        {visibleLocations.map((location: { id: string; name: string; slug: string; kind: string; is_published: boolean; markets?: { short_name?: string } | { short_name?: string }[] | null }) => {
          const market = Array.isArray(location.markets) ? location.markets[0] : location.markets;
          return (
            <li key={location.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{location.name}</p>
                <p className="text-sm text-muted">
                  {market?.short_name} · {location.kind} · {location.slug}
                  {location.is_published ? "" : " · hidden"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`/admin/locations?edit=${location.id}`} className="btn btn-outline">Edit</a>
                <form action={toggleLocationPublished}>
                  <input type="hidden" name="id" value={location.id} />
                  <input type="hidden" name="is_published" value={location.is_published ? "false" : "true"} />
                  <AdminSubmitButton className="btn btn-outline">
                    {location.is_published ? "Hide" : "Show"}
                  </AdminSubmitButton>
                </form>
                <form action={deleteLocation}>
                  <input type="hidden" name="id" value={location.id} />
                  <ConfirmSubmit className="btn btn-outline" message="Delete this location?">Delete</ConfirmSubmit>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
