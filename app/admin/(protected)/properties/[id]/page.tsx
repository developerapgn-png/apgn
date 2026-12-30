import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addPropertyImage,
  deleteProperty,
  deletePropertyImage,
  duplicateProperty,
  movePropertyImage,
  setPropertyCover,
} from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import PropertyForm, { PropertyImageManager } from "@/components/admin/PropertyForm";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import type { PropertyRecord } from "@/lib/types";

export default function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AdminSuspense>
      <EditPropertyContent params={params} />
    </AdminSuspense>
  );
}

async function EditPropertyContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: property }, { data: markets }, { data: categories }, { data: locations }, { data: projects }] =
    await Promise.all([
      supabase.from("properties").select("*, property_images ( id, url, is_cover, sort_order, alt )").eq("id", id).maybeSingle(),
      supabase.from("markets").select("*").order("sort_order"),
      supabase.from("property_categories").select("*").order("sort_order"),
      supabase.from("locations").select("*").order("sort_order"),
      supabase.from("projects").select("id, name, market_id").order("name"),
    ]);

  if (!property) notFound();
  const images = [...(property.property_images || [])].sort(
    (a: { sort_order?: number }, b: { sort_order?: number }) => (a.sort_order || 0) - (b.sort_order || 0),
  );

  return (
    <div>
      <AdminPageHeader
        title="Edit property"
        description="Update the listing details, photos and website visibility. Keep the language simple for buyers."
        extra={
          <>
            <StatusPill value={property.publish_status} />
            <StatusPill value={property.property_status} />
            {property.publish_status === "published" ? (
              <Link href={`/properties/${property.slug}`} className="btn btn-outline">View on website</Link>
            ) : null}
            <form action={duplicateProperty}>
              <input type="hidden" name="id" value={property.id} />
              <AdminSubmitButton className="btn btn-outline">Duplicate</AdminSubmitButton>
            </form>
          </>
        }
      />
      <div className="card mt-6 p-5">
        <PropertyForm
          property={property as PropertyRecord}
          markets={markets || []}
          categories={categories || []}
          locations={locations || []}
          projects={projects || []}
        />
        <PropertyImageManager propertyId={property.id} images={images} />
        <form action={addPropertyImage} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <input type="hidden" name="property_id" value={property.id} />
          <input className="field" name="url" placeholder="Or paste an image URL" required />
          <AdminSubmitButton className="btn btn-outline">Add image URL</AdminSubmitButton>
        </form>
        <ul className="mt-4 space-y-3">
          {images.map((image: { id: string; url: string; is_cover?: boolean }) => (
            <li key={image.id} className="flex flex-wrap items-center gap-3 border border-line p-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-16 w-24 object-cover" />
              <span className="min-w-0 flex-1 break-all">{image.url}</span>
              {image.is_cover ? <span className="text-xs font-medium text-gold-deep">Cover</span> : (
                <form action={setPropertyCover}>
                  <input type="hidden" name="id" value={image.id} />
                  <input type="hidden" name="property_id" value={property.id} />
                  <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Set cover</AdminSubmitButton>
                </form>
              )}
              <form action={movePropertyImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="property_id" value={property.id} />
                <input type="hidden" name="direction" value="up" />
                <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Up</AdminSubmitButton>
              </form>
              <form action={movePropertyImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="property_id" value={property.id} />
                <input type="hidden" name="direction" value="down" />
                <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Down</AdminSubmitButton>
              </form>
              <form action={deletePropertyImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="property_id" value={property.id} />
                <ConfirmSubmit className="btn btn-outline min-h-9 px-3 py-1 text-xs" message="Delete this photograph?">
                  Delete
                </ConfirmSubmit>
              </form>
            </li>
          ))}
        </ul>
        <form action={deleteProperty} className="mt-6">
          <input type="hidden" name="id" value={property.id} />
          <ConfirmSubmit className="btn btn-dark" message="Delete this property permanently?">
            Delete property
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
