import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteBlog, duplicateBlog } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import BlogForm from "@/components/admin/BlogForm";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import type { BlogRecord } from "@/lib/types";

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminSuspense>
      <EditBlogContent params={params} />
    </AdminSuspense>
  );
}

async function EditBlogContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: post }, { data: categories }, { data: markets }] = await Promise.all([
    supabase.from("blogs").select("*").eq("id", id).maybeSingle(),
    supabase.from("blog_categories").select("id, name").order("name"),
    supabase.from("markets").select("*").order("sort_order"),
  ]);
  if (!post) notFound();
  return (
    <div>
      <AdminPageHeader
        title="Edit article"
        description="Update the article title, text, photo and whether it is visible on the website."
        extra={
          <>
            <StatusPill value={post.publish_status} />
            {post.publish_status === "published" ? (
              <Link href={`/blog/${post.slug}`} className="btn btn-outline">View on website</Link>
            ) : null}
            <form action={duplicateBlog}>
              <input type="hidden" name="id" value={post.id} />
              <AdminSubmitButton className="btn btn-outline">Duplicate</AdminSubmitButton>
            </form>
          </>
        }
      />
      <div className="card mt-6 p-5">
        <BlogForm post={post as BlogRecord} categories={categories || []} markets={markets || []} />
        <form action={deleteBlog} className="mt-6">
          <input type="hidden" name="id" value={post.id} />
          <ConfirmSubmit className="btn btn-dark" message="Delete this article permanently?">
            Delete article
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
