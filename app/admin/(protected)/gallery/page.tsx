import Link from "next/link";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import OfficeGalleryManager from "@/components/admin/OfficeGalleryManager";
import { requireAdmin } from "@/lib/auth";
import { parseGalleryCategories, parseOfficePhotos } from "@/lib/office-gallery";
import { mergePage } from "@/lib/pages";

export default function AdminGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminGalleryContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminGalleryContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase.from("site_pages").select("*").eq("slug", "gallery").maybeSingle();
  const page = mergePage("gallery", data);
  const photos = parseOfficePhotos(page.extras.office_photos);
  const categories = parseGalleryCategories(page.extras.gallery_categories);

  return (
    <div>
      <AdminPageHeader
        title="Gallery photos"
        description="Upload photographs here. Create categories to group them. Those categories appear as sections on the public Gallery page."
        extra={
          <Link href="/gallery" className="btn btn-outline">
            View gallery
          </Link>
        }
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Click Choose photographs and pick one or more photographs from the computer.",
            "Wait until the upload finishes. The photos then appear on the website Gallery page.",
            "Create a category, then assign photographs to it. The public Gallery page shows each category as a section, not as a photo caption.",
            "Project photographs are uploaded on each project page, not here.",
          ]}
        />
      </div>
      {params.saved ? <p className="mt-3 text-sm text-green-800">Gallery updated.</p> : null}
      <OfficeGalleryManager photos={photos} categories={categories} />
    </div>
  );
}
