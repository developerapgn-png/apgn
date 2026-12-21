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
      <button className="btn btn-outline" type="submit" name="publish_status" value="draft">
        {draftLabel}
      </button>
      <button className="btn btn-gold" type="submit" name="publish_status" value="published">
        {publishLabel}
      </button>
    </div>
  );
}
