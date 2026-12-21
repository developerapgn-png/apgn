import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import PageForm from "@/components/admin/PageForm";
import { requireAdmin } from "@/lib/auth";
import { defaultPage, mergePage } from "@/lib/pages";

export default function AdminPageEditor({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading page editor...</p>}>
      <AdminPageEditorContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminPageEditorContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  if (!defaultPage(slug)) notFound();

  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_pages").select("*").eq("slug", slug).maybeSingle();
  const page = mergePage(slug, data);

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        <Link href="/admin/pages">Pages</Link>
      </p>
      <AdminPageHeader
        title={page.name}
        description="Change the heading, intro, photos and menu name for this website page. Save when you are done."
        extra={<Link href={page.path} className="btn btn-outline">View page</Link>}
      />
      {query.saved ? <p className="mt-3 text-sm text-green-800">Page saved.</p> : null}
      <PageForm page={page} />
    </div>
  );
}
