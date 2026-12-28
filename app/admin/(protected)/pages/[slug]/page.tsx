import Link from "next/link";
import { notFound } from "next/navigation";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import HomepageHeroManager from "@/components/admin/HomepageHeroManager";
import PageForm from "@/components/admin/PageForm";
import { requireAdmin } from "@/lib/auth";
import { homepageHeroUrl } from "@/lib/media";
import { defaultPage, mergePage } from "@/lib/pages";

export default function AdminPageEditor({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminPageEditorContent params={params} searchParams={searchParams} />
    </AdminSuspense>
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
        description={
          slug === "about"
            ? "Change the About Us heading, page text, homepage teaser, menu name and up to two photographs. Save when you are done."
            : "Change the heading, intro, photos and menu name for this website page. Save when you are done."
        }
        extra={<Link href={page.path} className="btn btn-outline">View page</Link>}
      />
      {query.saved ? <p className="mt-3 text-sm text-green-800">Page saved.</p> : null}
      {slug === "home" ? <HomepageHeroManager currentUrl={homepageHeroUrl(page.hero_image_url)} /> : null}
      <PageForm page={page} hideHero={slug === "home"} />
    </div>
  );
}
