import Link from "next/link";
import { bulkProjects, duplicateProject, patchProject } from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SelectAll from "@/components/admin/SelectAll";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";

export default function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; publish?: string; featured?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminProjectsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminProjectsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; publish?: string; featured?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase
    .from("projects")
    .select("id, name, slug, publish_status, featured, markets ( short_name )")
    .order("updated_at", { ascending: false });

  const query = (params.q || "").toLowerCase();
  const rows = (data || []).filter((project: { name: string; publish_status: string; featured: boolean }) => {
    if (query && !project.name.toLowerCase().includes(query)) return false;
    if (params.publish && project.publish_status !== params.publish) return false;
    if (params.featured === "yes" && !project.featured) return false;
    if (params.featured === "no" && project.featured) return false;
    return true;
  });
  const hasFilters = Boolean(params.q || params.publish || params.featured);
  const next = `/admin/projects?${new URLSearchParams(Object.entries(params).filter(([, value]) => Boolean(value)) as [string, string][]).toString()}`.replace(/\?$/, "");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Projects"
        description="Project pages appear on the website with photographs and details. Add a project, then upload its photos."
        actionHref="/admin/projects/new"
        actionLabel="Add project"
      />
      <AdminHowTo
        steps={[
          "Click Add project and fill the name, location and description.",
          "Save the project, then upload the cover photo and extra photographs.",
          "Use Show on website when the project is ready for buyers.",
        ]}
      />
      <p className="text-sm text-muted">{rows.length} {rows.length === 1 ? "project" : "projects"} shown</p>
      <form className="grid gap-3 border border-line bg-white p-4 md:grid-cols-3" data-admin-skip-toast="true">
        <label>
          <span className="mb-1 block text-sm font-medium">Search by name</span>
          <input className="field" name="q" placeholder="Type a project name" defaultValue={params.q} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Website visibility</span>
          <select className="field" name="publish" defaultValue={params.publish || ""}>
            <option value="">Draft and live</option>
            <option value="published">On website</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Featured projects</span>
          <select className="field" name="featured" defaultValue={params.featured || ""}>
            <option value="">All projects</option>
            <option value="yes">Featured only</option>
            <option value="no">Not featured</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-3">
          <AdminSubmitButton className="btn btn-dark" skipToast>Show matching projects</AdminSubmitButton>
          {hasFilters ? <Link href="/admin/projects" className="btn btn-outline">Clear filters</Link> : null}
        </div>
      </form>
      <form id="bulk-projects" action={bulkProjects} className="border border-line bg-white p-4">
        <p className="text-sm font-medium">Change several projects at once</p>
        <p className="mt-1 text-sm text-muted">Tick the projects in the table, then click one of these buttons.</p>
        <input type="hidden" name="next" value={next} />
        <div className="mt-3 flex flex-wrap gap-2">
          <AdminSubmitButton className="btn btn-outline" name="intent" value="publish">Show on website</AdminSubmitButton>
          <AdminSubmitButton className="btn btn-outline" name="intent" value="draft">Hide from website</AdminSubmitButton>
          <AdminSubmitButton className="btn btn-outline" name="intent" value="feature">Mark as featured</AdminSubmitButton>
          <AdminSubmitButton className="btn btn-outline" name="intent" value="unfeature">Remove featured</AdminSubmitButton>
          <ConfirmSubmit className="btn btn-dark" name="intent" value="delete" message="Delete the selected projects?">
            Delete selected
          </ConfirmSubmit>
        </div>
      </form>
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-soft/60">
              <th className="px-3 py-3"><SelectAll formId="bulk-projects" /></th>
              <th>Project</th>
              <th>Market</th>
              <th>Status</th>
              <th className="pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((project: { id: string; name: string; slug: string; publish_status: string; featured: boolean; markets?: { short_name?: string } | { short_name?: string }[] | null }) => {
              const market = Array.isArray(project.markets) ? project.markets[0] : project.markets;
              return (
                <tr key={project.id} className="border-b border-line">
                  <td className="px-3 py-3"><input form="bulk-projects" type="checkbox" name="ids" value={project.id} /></td>
                  <td className="py-3">
                    <Link href={`/admin/projects/${project.id}`} className="font-medium">{project.name}</Link>
                    <p className="text-xs text-muted">{project.featured ? "Featured" : "Regular"}</p>
                  </td>
                  <td>{market?.short_name}</td>
                  <td><StatusPill value={project.publish_status} /></td>
                  <td className="pr-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/projects/${project.id}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">Edit</Link>
                      <form action={patchProject}>
                        <input type="hidden" name="id" value={project.id} />
                        <input type="hidden" name="next" value={next} />
                        <input type="hidden" name="publish_status" value={project.publish_status === "published" ? "draft" : "published"} />
                        <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">
                          {project.publish_status === "published" ? "Hide from website" : "Show on website"}
                        </AdminSubmitButton>
                      </form>
                      <form action={patchProject}>
                        <input type="hidden" name="id" value={project.id} />
                        <input type="hidden" name="next" value={next} />
                        <input type="hidden" name="featured" value={project.featured ? "false" : "true"} />
                        <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">
                          {project.featured ? "Unfeature" : "Feature"}
                        </AdminSubmitButton>
                      </form>
                      <form action={duplicateProject}>
                        <input type="hidden" name="id" value={project.id} />
                        <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Duplicate</AdminSubmitButton>
                      </form>
                      {project.publish_status === "published" ? (
                        <Link href={`/projects/${project.slug}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">View</Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td className="px-3 py-8 text-muted" colSpan={5}>No projects match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
