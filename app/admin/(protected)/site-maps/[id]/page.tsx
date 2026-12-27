import { notFound } from "next/navigation";
import { updateSiteMap } from "@/app/actions/site-maps";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import SiteMapForm from "@/components/admin/SiteMapForm";
import { requireAdmin } from "@/lib/auth";
import { getSiteMap, listSiteMaps } from "@/lib/site-maps";

export default function EditSiteMapPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminSuspense>
      <EditSiteMapContent params={params} />
    </AdminSuspense>
  );
}

async function EditSiteMapContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [item, maps] = await Promise.all([getSiteMap(id), listSiteMaps()]);
  if (!item) notFound();
  const parents = maps.filter((row) => !row.parent_id).map((row) => ({ id: row.id, heading: row.heading }));
  const hasChildren = maps.some((row) => row.parent_id === item.id);

  return (
    <div>
      <AdminPageHeader
        title={item.parent_id ? "Edit sector map" : "Edit parent category"}
        description="Update the heading, photograph, Google Map location or button for this card."
      />
      <SiteMapForm action={updateSiteMap} item={item} parents={parents} hasChildren={hasChildren} />
    </div>
  );
}
