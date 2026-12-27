import Link from "next/link";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import StatusPill from "@/components/admin/StatusPill";
import SystemHealth from "@/components/admin/SystemHealth";
import { requireAdmin } from "@/lib/auth";
import { getSiteUrl, hasCloudinaryEnv, hasResendEnv, hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";
import { formatDate } from "@/lib/format";
import { fallbackEnquiryAlertEmail, normalizeAlertEmail } from "@/lib/private-settings";
import { getSampleContent } from "@/lib/sample-content";
import { countNewVisitorLeads, isLeadSubject } from "@/lib/visitor-leads";

const QUICK_LINKS = [
  {
    label: "Daily work",
    items: [
      { href: "/admin/properties/new", label: "Add property", hint: "Create a new listing" },
      { href: "/admin/properties", label: "Manage property listings", hint: "Edit, show or hide listings" },
      { href: "/admin/projects/new", label: "Add project", hint: "Create a project page" },
      { href: "/admin/projects", label: "Manage projects", hint: "Update project details and photos" },
      { href: "/admin/blogs/new", label: "Write article", hint: "Add a blog post" },
      { href: "/admin/blogs", label: "Manage articles", hint: "Edit or publish blog posts" },
      { href: "/admin/enquiries?status=new", label: "New messages", hint: "Open messages that still need a call" },
      { href: "/admin/enquiries", label: "All messages", hint: "Review buyer, seller and contact messages" },
      { href: "/admin/leads", label: "Leads", hint: "People who shared details to view listings" },
    ],
  },
  {
    label: "Account and website",
    items: [
      { href: "/admin/settings#enquiry-alert", label: "Update alert email", hint: "Choose where enquiry emails arrive" },
      { href: "/admin/account", label: "Change password", hint: "Update the admin password" },
      { href: "/admin/pages", label: "Edit page text", hint: "Change website headings and wording" },
      { href: "/admin/gallery", label: "Upload gallery photos", hint: "Add office and site photographs" },
      { href: "/admin/hero", label: "Homepage photo", hint: "Change, crop or remove the homepage picture" },
      { href: "/admin/settings", label: "Phone and office", hint: "Update contact details and branding" },
      { href: "/", label: "View website", hint: "Open the public site" },
    ],
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <AdminSuspense>
      <AdminDashboardContent />
    </AdminSuspense>
  );
}

async function AdminDashboardContent() {
  const { supabase } = await requireAdmin();

  const [
    properties,
    drafts,
    projects,
    draftProjectsCount,
    blogs,
    draftBlogsCount,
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
    privateSettings,
    sampleContent,
    newLeads,
  ] = await Promise.all([
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("publish_status", "draft"),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("publish_status", "draft"),
    supabase.from("blogs").select("id", { count: "exact", head: true }),
    supabase.from("blogs").select("id", { count: "exact", head: true }).eq("publish_status", "draft"),
    supabase.from("property_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("general_enquiries").select("id, subject").eq("status", "new"),
    supabase.from("seller_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("properties").select("id, title, publish_status, property_status, updated_at").order("updated_at", { ascending: false }).limit(5),
    supabase.from("property_enquiries").select("id, name, phone, status, created_at, property_title").order("created_at", { ascending: false }).limit(5),
    supabase.from("general_enquiries").select("id, name, phone, status, created_at, subject").order("created_at", { ascending: false }).limit(5),
    supabase.from("seller_enquiries").select("id, name, phone, status, created_at, property_type").order("created_at", { ascending: false }).limit(5),
    supabase.from("properties").select("id, title").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
    supabase.from("projects").select("id, name").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
    supabase.from("blogs").select("id, title").eq("publish_status", "draft").order("updated_at", { ascending: false }).limit(5),
    supabase.from("private_settings").select("enquiry_alert_email").eq("id", 1).maybeSingle(),
    getSampleContent(supabase),
    countNewVisitorLeads(supabase),
  ]);

  const newGeneral = ((generalEnquiries.data || []) as { subject?: string | null }[]).filter(
    (item) => !isLeadSubject(item.subject),
  ).length;
  const newEnquiries =
    (propertyEnquiries.count || 0) + newGeneral + (sellerEnquiries.count || 0);
  const draftCount =
    (drafts.count || 0) + (draftProjectsCount.count || 0) + (draftBlogsCount.count || 0);
  const alertEmail =
    normalizeAlertEmail(privateSettings.data?.enquiry_alert_email) || fallbackEnquiryAlertEmail();
  const liveData = hasSupabaseEnv();
  const dataReady = liveData ? !properties.error && hasServiceRoleEnv() : true;
  const mediaReady = hasCloudinaryEnv();
  const alertsReady = hasResendEnv();
  const siteUrl = getSiteUrl();
  const localSite = /localhost|127\.0\.0\.1/.test(siteUrl);

  const recentEnquiries = [
    ...(recentPropertyEnquiries.data || []).map((item: { id: string; name: string; phone: string; status: string; created_at: string; property_title?: string | null }) => ({
      ...item,
      kind: "property",
      detail: item.property_title || "Property enquiry",
    })),
    ...(recentGeneralEnquiries.data || [])
      .filter((item: { subject?: string | null }) => !isLeadSubject(item.subject))
      .map((item: { id: string; name: string; phone: string; status: string; created_at: string; subject?: string | null }) => ({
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
    .slice(0, 6);

  const attentionItems = [
    ...(draftProperties.data || []).map((item: { id: string; title: string }) => ({
      href: `/admin/properties/${item.id}`,
      label: item.title,
      kind: "Property draft",
    })),
    ...(draftProjects.data || []).map((item: { id: string; name: string }) => ({
      href: `/admin/projects/${item.id}`,
      label: item.name,
      kind: "Project draft",
    })),
    ...(draftBlogs.data || []).map((item: { id: string; title: string }) => ({
      href: `/admin/blogs/${item.id}`,
      label: item.title,
      kind: "Article draft",
    })),
  ];

  const summary = [
    { href: "/admin/enquiries?status=new", label: "New messages", value: newEnquiries },
    { href: "/admin/leads?status=new", label: "New leads", value: newLeads },
    { href: "/admin/properties", label: "Property listings", value: properties.count || 0 },
    { href: "/admin/properties?publish=draft", label: "Property drafts", value: drafts.count || 0 },
    { href: "/admin/projects", label: "Projects", value: projects.count || 0 },
    { href: "/admin/blogs", label: "Articles", value: blogs.count || 0 },
  ];

  const healthItems: Array<{
    label: string;
    status: string;
    detail: string;
    ready: boolean;
    href?: string;
  }> = [
    {
      label: "Listings and pages",
      status: dataReady ? "Working" : "Check",
      detail: liveData ? "Properties, pages and messages are loading from the website database." : "Local preview store is active on this machine.",
      ready: dataReady,
    },
    {
      label: "Photo uploads",
      status: mediaReady ? "Working" : "Setup needed",
      detail: mediaReady ? "Property, project and gallery photos can be uploaded." : "Photo upload is not connected yet.",
      ready: mediaReady,
    },
    {
      label: "Message emails",
      status: alertsReady ? "Working" : "Setup needed",
      detail: alertsReady ? `New enquiries send an email to ${alertEmail}.` : "Add the Resend API key before alert emails can send.",
      ready: alertsReady,
    },
    {
      label: "Admin login",
      status: "Working",
      detail: "You are signed in. This panel is hidden from Google.",
      ready: true,
    },
    {
      label: "Website address",
      status: localSite ? "Local preview" : "Live",
      detail: siteUrl.replace(/^https?:\/\//, ""),
      ready: true,
    },
  ];

  if (sampleContent.total) {
    healthItems.push({
      label: "Sample content",
      status: "Review",
      detail: `${sampleContent.total} sample records are still on the website.`,
      ready: false,
      href: "/admin/tools",
    });
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Home"
        description="Start here. Check new messages, add a property, or open any other admin page from the left menu."
        extra={<Link href="/admin/properties/new" className="btn btn-gold">Add property</Link>}
      />
      <AdminHowTo
        steps={[
          "Open Messages when a buyer or seller has written in.",
          "Open Property listings to add or edit a property.",
          "Open Gallery photos to upload office and site photographs.",
        ]}
      />

      <section>
        <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-4">
          {summary.map((item) => (
            <Link key={item.label} href={item.href} className="min-w-28 hover:text-gold-deep">
              <p className="text-xs uppercase tracking-wide text-muted">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold">{item.value}</p>
            </Link>
          ))}
        </div>
      </section>

      <SystemHealth items={healthItems} />

      <section>
        <h2 className="text-xl font-semibold">Quick links</h2>
        <p className="mt-1 text-sm text-muted">Use these shortcuts for daily work. Areas, property types and other setup pages stay in the left menu.</p>
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          {QUICK_LINKS.map((group) => (
            <div key={group.label}>
              <p className="text-xs font-semibold uppercase tracking-wide text-gold-deep">{group.label}</p>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="flex items-baseline justify-between gap-4 py-3 hover:text-gold-deep">
                      <span>
                        <span className="block font-medium">{item.label}</span>
                        <span className="mt-0.5 block text-sm text-muted">{item.hint}</span>
                      </span>
                      <span className="text-sm text-muted">Open</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm text-gold-deep">Open inbox</Link>
          </div>
          <ul className="mt-3 divide-y divide-line border-y border-line">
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

        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Needs attention</h2>
            {draftCount ? <span className="text-sm text-muted">{attentionItems.length} drafts</span> : null}
          </div>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {attentionItems.length ? attentionItems.map((item) => (
              <li key={item.href} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Link href={item.href} className="font-medium">{item.label}</Link>
                <span className="text-sm text-muted">{item.kind}</span>
              </li>
            )) : <li className="py-3 text-sm text-muted">No drafts waiting.</li>}
          </ul>
        </section>
      </div>

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Recently updated properties</h2>
          <Link href="/admin/properties" className="text-sm text-gold-deep">Manage all</Link>
        </div>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {(recentProperties.data || []).map((item: { id: string; title: string; publish_status: string; property_status: string }) => (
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
