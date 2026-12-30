import AdminSubmitButton from "@/components/admin/AdminSubmitButton";

export default function FormSaveBar({
  draftLabel = "Save as draft",
  publishLabel = "Show on website",
}: {
  draftLabel?: string;
  publishLabel?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2 border border-line bg-card p-3">
      <p className="w-full text-xs text-muted">Save as draft to keep working, or show it on the website when it is ready.</p>
      <AdminSubmitButton className="btn btn-outline" name="publish_status" value="draft" toast="Saved as draft.">
        {draftLabel}
      </AdminSubmitButton>
      <AdminSubmitButton className="btn btn-gold" name="publish_status" value="published" toast="Now visible on the website.">
        {publishLabel}
      </AdminSubmitButton>
    </div>
  );
}
