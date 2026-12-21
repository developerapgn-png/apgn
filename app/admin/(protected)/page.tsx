import Link from "next/link";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();

  const [
    properties,
    published,
    drafts,
    featured,
    sold,
    projects,
    blogs,
    propertyEnquiries,
    generalEnquiries,
    sellerEnquiries,
    recentProperties,
    recentPropertyEnquiries,
    recentGeneralEnquiries,
    recentSellerEnquiries,
    draftProperties,
    draftProjects,
    draftBlogs,
  ] = await Promise.all([
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("publish_status", "published"),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("publish_status", "draft"),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("featured", true),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("property_status", "sold"),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("blogs").select("id", { count: "exact", head: true }),
    supabase.from("property_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("general_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("seller_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("properties").select("id, title, publish_status, property_status, updated_at").order("updated_at", { ascending: false }).limit(6),
    supabase.from("property_enquiries").select("id, name, phone, status, created_at, property_title").order("created_at", { ascending: false }).limit(5),
    supabase.from("general_enquiries").select("id, name, phone, status, created_at, subject").order("created_at", { ascending: false }).limit(5),
    supabase.from("seller_enquiries").select("id, name, phone, status, created_at, property_type").order("created_at", { ascending: false }).limit(5),
    supabase.from("properties").select("id, title").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
    supabase.from("projects").select("id, name").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
    supabase.from("blogs").select("id, title").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
  ]);

  const cards = [
    ["Properties", properties.count || 0, "/admin/properties"],
    ["Published", published.count || 0, "/admin/properties?publish=published"],
    ["Drafts", drafts.count || 0, "/admin/properties?publish=draft"],
    ["Featured", featured.count || 0, "/admin/properties?featured=yes"],
    ["Sold", sold.count || 0, "/admin/properties?status=sold"],
    ["Projects", projects.count || 0, "/admin/projects"],
    ["Blogs", blogs.count || 0, "/admin/blogs"],
    ["New property enquiries", propertyEnquiries.count || 0, "/admin/enquiries?kind=property&status=new"],
    ["New general enquiries", generalEnquiries.count || 0, "/admin/enquiries?kind=general&status=new"],
    ["New seller enquiries", sellerEnquiries.count || 0, "/admin/enquiries?kind=seller&status=new"],
  ] as const;

  const recentEnquiries = [
    ...(recentPropertyEnquiries.data || []).map((item: { id: string; name: string; phone: string; status: string; created_at: string; property_title?: string | null }) => ({
      ...item,
      kind: "property",
      detail: item.property_title || "Property enquiry",
    })),
    ...(recentGeneralEnquiries.data || []).map((item: { id: string; name: string; phone: string; status: string; created_at: string; subject?: string | null }) => ({
      ...item,
      kind: "general",
      detail: item.subject || "General enquiry",
    })),
    ...(recentSellerEnquiries.data || []).map((item: { id: string; name: string; phone: string; status: string; created_at: string; property_type?: string | null }) => ({
      ...item,
      kind: "seller",
      detail: item.property_type || "Seller enquiry",
    })),
  ]
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Dashboard"
        description="See what is live on the website, open new enquiries, and jump to the daily work of adding properties, projects and articles."
        extra={
          <>
            <Link href="/admin/properties/new" className="btn btn-gold">Add property</Link>
            <Link href="/admin/projects/new" className="btn btn-outline">Add project</Link>
            <Link href="/admin/blogs/new" className="btn btn-outline">Add article</Link>
            <Link href="/admin/enquiries?status=new" className="btn btn-outline">New enquiries</Link>
            <Link href="/admin/pages" className="btn btn-outline">Edit pages</Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="card p-5 hover:border-gold">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm text-gold-deep">Open inbox</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {recentEnquiries.length ? recentEnquiries.map((item) => (
              <li key={`${item.kind}-${item.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/admin/enquiries/${item.kind}/${item.id}`} className="font-medium">
                    {item.name} · {item.phone}
                  </Link>
                  <p className="text-sm text-muted">{item.detail} · {formatDate(item.created_at)}</p>
                </div>
                <StatusPill value={item.status} />
              </li>
            )) : <li className="py-3 text-sm text-muted">No enquiries yet.</li>}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="text-xl font-semibold">Needs attention</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-sm font-medium">Draft properties</p>
              <ul className="mt-2 space-y-2 text-sm">
                {(draftProperties.data || []).map((item: { id: string; title: string }) => (
                  <li key={item.id}><Link href={`/admin/properties/${item.id}`}>{item.title}</Link></li>
                ))}
                {!draftProperties.data?.length ? <li className="text-muted">None</li> : null}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium">Draft projects</p>
              <ul className="mt-2 space-y-2 text-sm">
                {(draftProjects.data || []).map((item: { id: string; name: string }) => (
                  <li key={item.id}><Link href={`/admin/projects/${item.id}`}>{item.name}</Link></li>
                ))}
                {!draftProjects.data?.length ? <li className="text-muted">None</li> : null}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium">Draft articles</p>
              <ul className="mt-2 space-y-2 text-sm">
                {(draftBlogs.data || []).map((item: { id: string; title: string }) => (
                  <li key={item.id}><Link href={`/admin/blogs/${item.id}`}>{item.title}</Link></li>
                ))}
                {!draftBlogs.data?.length ? <li className="text-muted">None</li> : null}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Recently updated properties</h2>
          <Link href="/admin/properties" className="text-sm text-gold-deep">Manage all</Link>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {(recentProperties.data || []).map((item: { id: string; title: string; publish_status: string; property_status: string; updated_at: string }) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <Link href={`/admin/properties/${item.id}`} className="font-medium">{item.title}</Link>
              <div className="flex gap-2">
                <StatusPill value={item.publish_status} />
                <StatusPill value={item.property_status} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
