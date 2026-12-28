import Link from "next/link";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_PAGES, mergePage, type SitePage } from "@/lib/pages";

export default function AdminPagesPage() {
  return (
    <AdminSuspense>
      <AdminPagesContent />
    </AdminSuspense>
  );
}

async function AdminPagesContent() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_pages").select("*").order("nav_order");
  const stored = new Map(((data || []) as SitePage[]).map((page) => [page.slug, page]));
  const pages = DEFAULT_PAGES.map((page) => mergePage(page.slug, stored.get(page.slug)));

  return (
    <div>
      <AdminPageHeader
        title="Page text"
        description="Change the headings and wording visitors see on each website page. Open a page, edit the text, then save."
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Find the page you want to change, such as Home, About Us or Contact.",
            "Click Edit, update the heading or paragraph, then save. About Us also lets you upload one or two photographs.",
            "Click View to check the page on the website.",
          ]}
        />
      </div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {pages.map((page) => (
          <li key={page.slug} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-semibold">{page.name}</p>
              <p className="text-sm text-muted">
                {page.path}
                {page.show_in_nav ? ` · nav: ${page.nav_label}` : " · hidden from nav"}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href={page.path} className="btn btn-outline">View</Link>
              <Link href={`/admin/pages/${page.slug}`} className="btn btn-gold">Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
