import Link from "next/link";
import { bulkBlogs, duplicateBlog, patchBlog } from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SelectAll from "@/components/admin/SelectAll";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export default function AdminBlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; publish?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminBlogsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminBlogsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; publish?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase
    .from("blogs")
    .select("id, title, slug, publish_status, published_at, blog_categories ( name )")
    .order("updated_at", { ascending: false });

  const query = (params.q || "").toLowerCase();
  const rows = (data || []).filter((post: { title: string; publish_status: string }) => {
    if (query && !post.title.toLowerCase().includes(query)) return false;
    if (params.publish && post.publish_status !== params.publish) return false;
    return true;
  });
  const hasFilters = Boolean(params.q || params.publish);
  const next = `/admin/blogs?${new URLSearchParams(Object.entries(params).filter(([, value]) => Boolean(value)) as [string, string][]).toString()}`.replace(/\?$/, "");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Articles"
        description="These articles appear on the Blog page. Write a new article, edit an old one, or hide it from the website."
        actionHref="/admin/blogs/new"
        actionLabel="Write article"
      />
      <AdminHowTo
        steps={[
          "Click Write article and add a title, short intro and full text.",
          "Add a main photo if you have one.",
          "Click Publish article when buyers should see it on the website.",
        ]}
      />
      <p className="text-sm text-muted">{rows.length} {rows.length === 1 ? "article" : "articles"} shown</p>
      <form className="grid gap-3 border border-line bg-white p-4 md:grid-cols-2" data-admin-skip-toast="true">
        <label>
          <span className="mb-1 block text-sm font-medium">Search by title</span>
          <input className="field" name="q" placeholder="Type an article title" defaultValue={params.q} />
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Website visibility</span>
          <select className="field" name="publish" defaultValue={params.publish || ""}>
            <option value="">Draft and live</option>
            <option value="published">On website</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <AdminSubmitButton className="btn btn-dark" skipToast>Show matching articles</AdminSubmitButton>
          {hasFilters ? <Link href="/admin/blogs" className="btn btn-outline">Clear filters</Link> : null}
        </div>
      </form>
      <form id="bulk-blogs" action={bulkBlogs} className="border border-line bg-white p-4">
        <p className="text-sm font-medium">Change several articles at once</p>
        <p className="mt-1 text-sm text-muted">Tick the articles in the table, then click one of these buttons.</p>
        <input type="hidden" name="next" value={next} />
        <div className="mt-3 flex flex-wrap gap-2">
          <AdminSubmitButton className="btn btn-outline" name="intent" value="publish">Show on website</AdminSubmitButton>
          <AdminSubmitButton className="btn btn-outline" name="intent" value="draft">Hide from website</AdminSubmitButton>
          <ConfirmSubmit className="btn btn-dark" name="intent" value="delete" message="Delete the selected articles?">
            Delete selected
          </ConfirmSubmit>
        </div>
      </form>
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-soft/60">
              <th className="px-3 py-3"><SelectAll formId="bulk-blogs" /></th>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th className="pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((post: { id: string; title: string; slug: string; publish_status: string; published_at: string | null; blog_categories?: { name?: string } | { name?: string }[] | null }) => {
              const category = Array.isArray(post.blog_categories) ? post.blog_categories[0] : post.blog_categories;
              return (
                <tr key={post.id} className="border-b border-line">
                  <td className="px-3 py-3"><input form="bulk-blogs" type="checkbox" name="ids" value={post.id} /></td>
                  <td className="py-3">
                    <Link href={`/admin/blogs/${post.id}`} className="font-medium">{post.title}</Link>
                    <p className="text-xs text-muted">{formatDate(post.published_at) || "Not published yet"}</p>
                  </td>
                  <td>{category?.name || "—"}</td>
                  <td><StatusPill value={post.publish_status} /></td>
                  <td className="pr-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/blogs/${post.id}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">Edit</Link>
                      <form action={patchBlog}>
                        <input type="hidden" name="id" value={post.id} />
                        <input type="hidden" name="next" value={next} />
                        <input type="hidden" name="publish_status" value={post.publish_status === "published" ? "draft" : "published"} />
                        <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">
                          {post.publish_status === "published" ? "Hide" : "Publish"}
                        </AdminSubmitButton>
                      </form>
                      <form action={duplicateBlog}>
                        <input type="hidden" name="id" value={post.id} />
                        <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Duplicate</AdminSubmitButton>
                      </form>
                      {post.publish_status === "published" ? (
                        <Link href={`/blog/${post.slug}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">View</Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td className="px-3 py-8 text-muted" colSpan={5}>No articles match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
