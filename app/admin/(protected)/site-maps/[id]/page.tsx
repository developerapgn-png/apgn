import { notFound } from "next/navigation";
import { updateSiteMap } from "@/app/actions/site-maps";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import SiteMapForm from "@/components/admin/SiteMapForm";
import { requireAdmin } from "@/lib/auth";
import { getSiteMap } from "@/lib/site-maps";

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
  const item = await getSiteMap(id);
  if (!item) notFound();

  return (
    <div>
      <AdminPageHeader title="Edit map" description="Update the heading, photograph, Google Map location or button for this card." />
      <SiteMapForm action={updateSiteMap} item={item} />
    </div>
  );
}
