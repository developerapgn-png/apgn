import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import SiteMapForm from "@/components/admin/SiteMapForm";
import { createSiteMap } from "@/app/actions/site-maps";
import { requireAdmin } from "@/lib/auth";

export default function NewSiteMapPage() {
  return (
    <AdminSuspense>
      <NewSiteMapContent />
    </AdminSuspense>
  );
}

async function NewSiteMapContent() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader
        title="Add map"
        description="This card will appear on the public Site Maps page after you save it."
      />
      <SiteMapForm action={createSiteMap} />
    </div>
  );
}
