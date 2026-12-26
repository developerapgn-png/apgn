import { redirect } from "next/navigation";
import { removeSampleContent } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth";
import { getSampleContent } from "@/lib/sample-content";

export default function AdminToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ removed?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminToolsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminToolsContent({
  searchParams,
}: {
  searchParams: Promise<{ removed?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const samples = await getSampleContent(supabase);

  if (!samples.total && !params.removed) {
    redirect("/admin");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Remove sample content"
        description="This page deletes leftover sample properties, projects and articles. Use it only when those sample records should no longer appear."
      />
      {params.removed ? <p className="text-sm text-green-800">Sample records removed.</p> : null}
      <section className="card p-5">
        <h2 className="text-xl font-semibold">Sample content</h2>
        <p className="mt-2 text-sm text-muted">{samples.total} sample records currently on the website.</p>
        <ul className="mt-4 space-y-2 text-sm">
          {samples.properties.map((item) => (
            <li key={item.id}>{item.title}</li>
          ))}
          {samples.projects.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
          {samples.blogs.map((item) => (
            <li key={item.id}>{item.title}</li>
          ))}
          {!samples.total ? <li className="text-muted">No sample records remain.</li> : null}
        </ul>
        {samples.total ? (
          <form action={removeSampleContent} className="mt-5">
            <ConfirmSubmit className="btn btn-dark" message="Delete all sample properties, projects and articles?">
              Remove all sample content
            </ConfirmSubmit>
          </form>
        ) : (
          <p className="mt-5 text-sm text-muted">
            Tools is hidden from the sidebar now that sample content is gone.
          </p>
        )}
      </section>
    </div>
  );
}
