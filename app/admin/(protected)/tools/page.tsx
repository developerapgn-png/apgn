import { removeSampleContent } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth";

function isSample(value: unknown) {
  return String(value || "").startsWith("Sample —");
}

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
  const [{ data: properties }, { data: projects }, { data: blogs }] = await Promise.all([
    supabase.from("properties").select("id, title"),
    supabase.from("projects").select("id, name"),
    supabase.from("blogs").select("id, title"),
  ]);

  const sampleProperties = (properties || []).filter((item: { title: string }) => isSample(item.title));
  const sampleProjects = (projects || []).filter((item: { name: string }) => isSample(item.name));
  const sampleBlogs = (blogs || []).filter((item: { title: string }) => isSample(item.title));
  const total = sampleProperties.length + sampleProjects.length + sampleBlogs.length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tools"
        description="Use this page for extra website controls. When real listings are ready, you can remove every record that starts with Sample — in one step."
      />
      {params.removed ? <p className="text-sm text-green-800">Sample records removed.</p> : null}
      <section className="card p-5">
        <h2 className="text-xl font-semibold">Sample content</h2>
        <p className="mt-2 text-sm text-muted">{total} sample records currently on the website.</p>
        <ul className="mt-4 space-y-2 text-sm">
          {sampleProperties.map((item: { id: string; title: string }) => (
            <li key={item.id}>{item.title}</li>
          ))}
          {sampleProjects.map((item: { id: string; name: string }) => (
            <li key={item.id}>{item.name}</li>
          ))}
          {sampleBlogs.map((item: { id: string; title: string }) => (
            <li key={item.id}>{item.title}</li>
          ))}
          {!total ? <li className="text-muted">No sample records remain.</li> : null}
        </ul>
        {total ? (
          <form action={removeSampleContent} className="mt-5">
            <ConfirmSubmit className="btn btn-dark" message="Delete all sample properties, projects and articles?">
              Remove all sample content
            </ConfirmSubmit>
          </form>
        ) : null}
      </section>
    </div>
  );
}
