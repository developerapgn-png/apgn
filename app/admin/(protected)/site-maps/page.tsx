import Link from "next/link";
import { randomUUID } from "crypto";
import { deleteSiteMap, moveSiteMap, toggleSiteMap } from "@/app/actions/site-maps";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SITE_MAPS, listSiteMaps, saveSiteMaps } from "@/lib/site-maps";

export default function AdminSiteMapsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminSiteMapsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminSiteMapsContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  let rows = await listSiteMaps();
  if (!rows.length) {
    const seeded = DEFAULT_SITE_MAPS.map((item, index) => ({ ...item, id: randomUUID(), sort_order: index + 1 }));
    try {
      await saveSiteMaps(seeded);
      rows = await listSiteMaps();
    } catch {
      rows = seeded;
    }
    if (!rows.length) rows = seeded;
  }

  return (
    <div>
      <AdminPageHeader
        title="Site maps"
        description="Add the maps buyers see on the Site Maps page. Each card can have a heading, description, map photograph, Google Map location and an optional button."
        actionHref="/admin/site-maps/new"
        actionLabel="Add map"
        extra={
          <Link href="/site-maps" className="btn btn-outline">
            View Site Maps
          </Link>
        }
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Click Add map and fill the heading, description and map photograph.",
            "Add a Google Map location if you want the live map under the photograph.",
            "Use Move up or Move down to change the order, Hide to take a map off the website, or Delete to remove it.",
          ]}
        />
      </div>
      {params.saved ? <p className="mt-3 text-sm text-green-800">Site maps updated.</p> : null}
      <div className="mt-6 grid gap-4">
        {rows.map((item, index) => (
          <article key={item.id} className="border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Map {index + 1}</p>
                <h2 className="mt-1 text-xl font-medium">{item.heading}</h2>
                {item.description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{item.description}</p> : null}
              </div>
              <StatusPill value={item.is_published ? "published" : "draft"} />
            </div>
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image_url} alt="" className="mt-4 max-h-48 rounded-xl border border-line object-contain" />
            ) : null}
            <p className="mt-3 text-sm text-muted">
              Google Map: {item.google_map_location || "Not added"}
            </p>
            <p className="mt-1 text-sm text-muted">
              Button: {item.cta_text && item.cta_url ? `${item.cta_text} → ${item.cta_url}` : "Not added"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/admin/site-maps/${item.id}`} className="btn btn-gold">
                Edit
              </Link>
              <form action={moveSiteMap}>
                <input type="hidden" name="id" value={item.id} />
                <button className="btn btn-outline" name="direction" value="up" type="submit" disabled={index === 0}>
                  Move up
                </button>
              </form>
              <form action={moveSiteMap}>
                <input type="hidden" name="id" value={item.id} />
                <button className="btn btn-outline" name="direction" value="down" type="submit" disabled={index === rows.length - 1}>
                  Move down
                </button>
              </form>
              <form action={toggleSiteMap}>
                <input type="hidden" name="id" value={item.id} />
                <button className="btn btn-outline" type="submit">
                  {item.is_published ? "Hide" : "Show"}
                </button>
              </form>
              <form action={deleteSiteMap}>
                <input type="hidden" name="id" value={item.id} />
                <ConfirmSubmit className="btn btn-dark" message="Delete this map?">
                  Delete
                </ConfirmSubmit>
              </form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
