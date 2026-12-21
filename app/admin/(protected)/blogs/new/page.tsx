import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import BlogForm from "@/components/admin/BlogForm";
import { requireAdmin } from "@/lib/auth";

export default function NewBlogPage() {
  return (
    <AdminSuspense>
      <NewBlogContent />
    </AdminSuspense>
  );
}

async function NewBlogContent() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, { data: markets }] = await Promise.all([
    supabase.from("blog_categories").select("id, name").order("name"),
    supabase.from("markets").select("*").order("sort_order"),
  ]);
  return (
    <div>
      <AdminPageHeader
        title="Add article"
        description="Write a buyer-friendly article. The website address is created from the title. Use the text editor tools if you want a heading, list or starting draft."
      />
      <div className="card mt-6 p-5">
        <BlogForm categories={categories || []} markets={markets || []} />
      </div>
    </div>
  );
}
