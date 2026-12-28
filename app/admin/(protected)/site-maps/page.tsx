import Link from "next/link";
import { randomUUID } from "crypto";
import { deleteSiteMap, moveSiteMap, toggleSiteMap } from "@/app/actions/site-maps";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SITE_MAPS, listSiteMaps, nestSiteMaps, saveSiteMaps, type SiteMapItem } from "@/lib/site-maps";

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

function MapActions({
  item,
  index,
  total,
  kind,
}: {
  item: SiteMapItem;
  index: number;
  total: number;
  kind: "category" | "sector";
}) {
  const isSector = kind === "sector";
  const deleteMessage = isSector
    ? "Delete this sector map?"
    : "Delete this parent category? Sector cards under it will also be deleted.";

  return (
    <div className={isSector ? "admin-sector-actions mt-3 grid grid-cols-2 gap-1.5" : "mt-4 flex flex-wrap gap-2"}>
      <Link href={`/admin/site-maps/${item.id}`} className="btn btn-gold">
        Edit
      </Link>
      {kind === "category" ? (
        <Link href={`/admin/site-maps/new?parent=${item.id}`} className="btn btn-outline">
          Add sector
        </Link>
      ) : null}
      <form action={moveSiteMap}>
        <input type="hidden" name="id" value={item.id} />
        <button className="btn btn-outline" name="direction" value="up" type="submit" disabled={index === 0}>
          {isSector ? "Left" : "Move up"}
        </button>
      </form>
      <form action={moveSiteMap}>
        <input type="hidden" name="id" value={item.id} />
        <button className="btn btn-outline" name="direction" value="down" type="submit" disabled={index === total - 1}>
          {isSector ? "Right" : "Move down"}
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
        <ConfirmSubmit className="btn btn-dark" message={deleteMessage}>
          Delete
        </ConfirmSubmit>
      </form>
    </div>
  );
}

function MapSummary({ item, label }: { item: SiteMapItem; label: string }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted">{label}</p>
          <h2 className="mt-1 text-xl font-medium">{item.heading}</h2>
          {item.description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{item.description}</p> : null}
        </div>
        <StatusPill value={item.is_published ? "published" : "draft"} />
      </div>
      {item.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image_url} alt="" className="mt-4 max-h-48 rounded-xl border border-line object-contain" />
      ) : null}
      {item.parent_id ? (
        <p className="mt-3 text-sm text-muted">Google Map: {item.google_map_location || "Not added"}</p>
      ) : null}
      <p className={`${item.parent_id ? "mt-1" : "mt-3"} text-sm text-muted`}>
        Button: {item.cta_text && item.cta_url ? `${item.cta_text} → ${item.cta_url}` : "Not added"}
      </p>
    </>
  );
}

function NestedSectorCard({
  item,
  index,
  total,
}: {
  item: SiteMapItem;
  index: number;
  total: number;
}) {
  return (
    <article className="admin-sector-card shrink-0 rounded-xl border border-line bg-soft p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-muted">Sector {index + 1}</p>
          <h3 className="mt-1 line-clamp-2 text-base font-medium leading-5">{item.heading}</h3>
        </div>
        <span className="shrink-0">
          <StatusPill value={item.is_published ? "published" : "draft"} />
        </span>
      </div>
      <div className="mt-3 h-28 overflow-hidden rounded-lg border border-line bg-white">
        {item.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <p className="flex h-full items-center justify-center px-3 text-center text-xs text-muted">No image</p>
        )}
      </div>
      <p className="mt-2 truncate text-xs text-muted">
        Map: {item.google_map_location ? "Added" : "Not added"}
      </p>
      <MapActions item={item} index={index} total={total} kind="sector" />
    </article>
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
  const tree = nestSiteMaps(rows);

  return (
    <div>
      <AdminPageHeader
        title="Site maps"
        description="Add parent categories first. Then add sector cards under each category, with the same heading, map photograph, Google Map location and optional button."
        actionHref="/admin/site-maps/new"
        actionLabel="Add parent category"
        extra={
          <Link href="/site-maps" className="btn btn-outline">
            View Site Maps
          </Link>
        }
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Click Add parent category for Greater Noida, Noida, YEIDA or any other area card.",
            "Open a parent category and click Add sector to nest a sector card under it. Nested sectors sit in a sideways row, so a long list does not push the next parent down the page.",
            "Each sector card can have a heading, description, layout photograph, Google Map location and a button. The Google location opens as a live map on that sector's details page.",
            "Use Move up or Move down on a parent, and Left or Right on a nested sector, to change order. Hide takes a card off the website. Delete removes it.",
          ]}
        />
      </div>
      {params.saved ? <p className="mt-3 text-sm text-green-800">Site maps updated.</p> : null}
      <div className="mt-6 grid gap-4">
        {tree.map((item, index) => (
          <article key={item.id} className="min-w-0 border border-line bg-white p-5">
            <MapSummary item={item} label={`Parent category ${index + 1}`} />
            <MapActions item={item} index={index} total={tree.length} kind="category" />
            <div className="mt-5 min-w-0 border-t border-line pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  Sectors in {item.heading}
                  {item.children.length ? (
                    <span className="ml-2 font-normal text-muted">
                      {item.children.length}
                      {item.children.length > 2 ? " · scroll sideways" : ""}
                    </span>
                  ) : null}
                </p>
                <Link href={`/admin/site-maps/new?parent=${item.id}`} className="text-sm text-gold hover:underline">
                  Add sector
                </Link>
              </div>
              {item.children.length ? (
                <div className="admin-sector-scroll-wrap">
                  <div className="admin-sector-scroll">
                    {item.children.map((child, childIndex) => (
                      <NestedSectorCard
                        key={child.id}
                        item={child}
                        index={childIndex}
                        total={item.children.length}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">No sector cards yet. Add the sectors that belong under this category.</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
