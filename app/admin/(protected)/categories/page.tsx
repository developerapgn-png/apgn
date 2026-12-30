import {
  deleteBlogCategory,
  deletePropertyCategory,
  saveBlogCategory,
  savePropertyCategory,
} from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SlugField from "@/components/admin/SlugField";
import { requireAdmin } from "@/lib/auth";

export default function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ property?: string; blog?: string }>;
}) {
  return (
    <AdminSuspense>
      <CategoriesContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function CategoriesContent({
  searchParams,
}: {
  searchParams: Promise<{ property?: string; blog?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const [{ data: propertyCategories }, { data: blogCategories }] = await Promise.all([
    supabase.from("property_categories").select("*").order("sort_order"),
    supabase.from("blog_categories").select("*").order("name"),
  ]);
  const editingProperty = (propertyCategories || []).find((item: { id: string }) => item.id === params.property);
  const editingBlog = (blogCategories || []).find((item: { id: string }) => item.id === params.blog);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Property types"
        description="These are the types buyers can filter by, such as residential plots or flats. Article types are listed further down."
      />
      <AdminHowTo
        steps={[
          "Add a property type only if the website needs a new filter.",
          "Use a clear name, such as Residential plots.",
          "Article types are used when writing blog posts.",
        ]}
      />

      <form action={savePropertyCategory} className="card grid gap-3 p-5 md:grid-cols-2">
        <h2 className="text-xl font-semibold md:col-span-2">
          {editingProperty ? "Edit property type" : "Add property type"}
        </h2>
        {editingProperty ? <input type="hidden" name="id" value={editingProperty.id} /> : null}
        <label>
          <span className="mb-1 block text-sm font-medium">Name</span>
          <input className="field" name="name" required defaultValue={editingProperty?.name || ""} />
        </label>
        <SlugField sourceName="name" defaultValue={editingProperty?.slug} prefix="/yeida/" />
        <label>
          <span className="mb-1 block text-sm font-medium">Display order</span>
          <input className="field" name="sort_order" defaultValue={editingProperty?.sort_order ?? ""} />
        </label>
        <label className="md:col-span-2">
          <span className="mb-1 block text-sm font-medium">Short description</span>
          <textarea className="field" name="description" defaultValue={editingProperty?.description || ""} />
        </label>
        <AdminSubmitButton className="btn btn-gold">Save property type</AdminSubmitButton>
      </form>

      <ul className="space-y-3">
        {(propertyCategories || []).map((category: { id: string; name: string; slug: string; sort_order: number; description: string | null }) => (
          <li key={category.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{category.name}</p>
              <p className="text-sm text-muted">{category.slug} · order {category.sort_order}</p>
            </div>
            <div className="flex gap-2">
              <a href={`/admin/categories?property=${category.id}`} className="btn btn-outline">Edit</a>
              <form action={deletePropertyCategory}>
                <input type="hidden" name="id" value={category.id} />
                <ConfirmSubmit className="btn btn-outline" message="Delete this property type?">Delete</ConfirmSubmit>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <form action={saveBlogCategory} className="card grid gap-3 p-5 md:grid-cols-2">
        <h2 className="text-xl font-semibold md:col-span-2">
          {editingBlog ? "Edit blog category" : "Add blog category"}
        </h2>
        {editingBlog ? <input type="hidden" name="id" value={editingBlog.id} /> : null}
        <label>
          <span className="mb-1 block text-sm font-medium">Name</span>
          <input className="field" name="name" required defaultValue={editingBlog?.name || ""} />
        </label>
        <SlugField sourceName="name" defaultValue={editingBlog?.slug} prefix="/blog/" />
        <AdminSubmitButton className="btn btn-gold">Save blog category</AdminSubmitButton>
      </form>

      <ul className="space-y-3">
        {(blogCategories || []).map((category: { id: string; name: string; slug: string }) => (
          <li key={category.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{category.name}</p>
              <p className="text-sm text-muted">{category.slug}</p>
            </div>
            <div className="flex gap-2">
              <a href={`/admin/categories?blog=${category.id}`} className="btn btn-outline">Edit</a>
              <form action={deleteBlogCategory}>
                <input type="hidden" name="id" value={category.id} />
                <ConfirmSubmit className="btn btn-outline" message="Delete this blog category?">Delete</ConfirmSubmit>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
