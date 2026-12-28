import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import SiteMapForm from "@/components/admin/SiteMapForm";
import { createSiteMap } from "@/app/actions/site-maps";
import { requireAdmin } from "@/lib/auth";
import { listSiteMaps } from "@/lib/site-maps";

export default function NewSiteMapPage({
  searchParams,
}: {
  searchParams: Promise<{ parent?: string }>;
}) {
  return (
    <AdminSuspense>
      <NewSiteMapContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function NewSiteMapContent({
  searchParams,
}: {
  searchParams: Promise<{ parent?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const maps = await listSiteMaps();
  const parents = maps.filter((item) => !item.parent_id).map((item) => ({ id: item.id, heading: item.heading }));
  const parentId = parents.some((item) => item.id === params.parent) ? params.parent : "";
  const parent = parents.find((item) => item.id === parentId);

  return (
    <div>
      <AdminPageHeader
        title={parent ? `Add sector in ${parent.heading}` : "Add parent category"}
        description={
          parent
            ? "This sector card will appear under the selected parent category. Add a Google Map location so the details page can show a live map."
            : "This card will appear as a parent category on the Site Maps page. You can add sector cards under it after saving."
        }
      />
      <SiteMapForm action={createSiteMap} parents={parents} defaultParentId={parentId} />
    </div>
  );
}
