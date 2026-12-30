import Link from "next/link";
import AdminSuspense from "@/components/admin/AdminSuspense";
import { bulkEnquiries } from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SelectAll from "@/components/admin/SelectAll";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatPhoneForTel } from "@/lib/format";
import { isLeadSubject } from "@/lib/visitor-leads";
import { whatsappUrl } from "@/lib/whatsapp";

type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  status: string;
  created_at: string;
  property_title?: string | null;
  market_slug?: string | null;
  subject?: string | null;
  property_type?: string | null;
  kind: string;
};

export default function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; status?: string; q?: string; market?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminEnquiriesContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function loadKind(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  kind: string,
  params: { status?: string; q?: string; market?: string },
) {
  const table = kind === "seller" ? "seller_enquiries" : kind === "general" ? "general_enquiries" : "property_enquiries";
  let query = supabase.from(table).select("*").order("created_at", { ascending: false });
  if (params.status) query = query.eq("status", params.status);
  if (params.q) {
    const safeQuery = params.q.replace(/[%_,()]/g, " ").trim();
    if (safeQuery) query = query.or(`name.ilike.%${safeQuery}%,phone.ilike.%${safeQuery}%`);
  }
  if (params.market && kind !== "seller") query = query.eq("market_slug", params.market);
  const { data } = await query;
  return (data || [])
    .filter((item: EnquiryRow) => kind !== "general" || !isLeadSubject(item.subject))
    .map((item: EnquiryRow) => ({ ...item, kind }));
}

async function AdminEnquiriesContent({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; status?: string; q?: string; market?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const kind = params.kind || "all";
  const rows: EnquiryRow[] =
    kind === "all"
      ? (
          await Promise.all([
            loadKind(supabase, "property", params),
            loadKind(supabase, "general", params),
            loadKind(supabase, "seller", params),
          ])
        )
          .flat()
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      : await loadKind(supabase, kind, params);

  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => Boolean(value)) as [string, string][],
  ).toString();
  const next = `/admin/enquiries${query ? `?${query}` : ""}`;
  const exportHref = `/api/admin/enquiries/export${query ? `?${query}` : ""}`;

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="People who filled a form on the website appear here. Open a message, call or WhatsApp the person, then mark it as contacted."
        extra={<a href={exportHref} className="btn btn-outline">Download list</a>}
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "New messages are the ones that still need a call.",
            "Click the person's name to open the full message.",
            "Use Call or WhatsApp, then save the status as Contacted.",
          ]}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["all", "All messages"],
          ["property", "Property"],
          ["general", "General"],
          ["seller", "Seller"],
        ].map(([value, label]) => {
          const href = value === "all" ? "/admin/enquiries" : `/admin/enquiries?kind=${value}`;
          const active = kind === value;
          return (
            <Link
              key={value}
              href={href}
              className={`btn ${active ? "btn-dark" : "btn-outline"}`}
            >
              {label}
            </Link>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted">{rows.length} {rows.length === 1 ? "message" : "messages"} shown</p>
      <form className="mt-4 grid gap-3 border border-line bg-white p-4 md:grid-cols-2 xl:grid-cols-4" data-admin-skip-toast="true">
        <input type="hidden" name="kind" value={kind === "all" ? "" : kind} />
        <label>
          <span className="mb-1 block text-sm font-medium">Status</span>
          <select className="field" name="status" defaultValue={params.status || ""}>
            <option value="">Any status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="interested">Interested</option>
            <option value="follow_up">Follow-up</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Market</span>
          <select className="field" name="market" defaultValue={params.market || ""}>
            <option value="">Any market</option>
            <option value="yeida">YEIDA</option>
            <option value="dholera">Dholera</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Search name or phone</span>
          <input className="field" name="q" placeholder="Type a name or phone number" defaultValue={params.q} />
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <AdminSubmitButton className="btn btn-gold" skipToast>Show matching messages</AdminSubmitButton>
          <Link href="/admin/enquiries" className="btn btn-outline">Clear filters</Link>
        </div>
      </form>

      {kind !== "all" ? (
        <form id="bulk-enquiries" action={bulkEnquiries} className="mt-5 border border-line bg-white p-4">
          <p className="text-sm font-medium">Update several messages at once</p>
          <p className="mt-1 text-sm text-muted">Tick the messages in the table, then choose a status.</p>
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="next" value={next} />
          <div className="mt-3 flex flex-wrap gap-2">
            <AdminSubmitButton className="btn btn-outline" name="intent" value="contacted">Mark contacted</AdminSubmitButton>
            <AdminSubmitButton className="btn btn-outline" name="intent" value="interested">Mark interested</AdminSubmitButton>
            <AdminSubmitButton className="btn btn-outline" name="intent" value="follow_up">Mark follow-up</AdminSubmitButton>
            <AdminSubmitButton className="btn btn-outline" name="intent" value="closed">Mark closed</AdminSubmitButton>
            <ConfirmSubmit className="btn btn-dark" name="intent" value="delete" message="Delete the selected enquiries?">
              Delete selected
            </ConfirmSubmit>
          </div>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">To update several messages at once, first open Property, General or Seller.</p>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {kind !== "all" ? <th className="py-2"><SelectAll formId="bulk-enquiries" /></th> : null}
              <th className="py-2">Contact</th>
              <th>Type</th>
              <th>Details</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={`${item.kind}-${item.id}`} className="border-b border-line">
                {kind !== "all" ? (
                  <td className="py-3"><input form="bulk-enquiries" type="checkbox" name="ids" value={item.id} /></td>
                ) : null}
                <td className="py-3">
                  <Link href={`/admin/enquiries/${item.kind}/${item.id}`} className="font-medium">
                    {item.name}
                  </Link>
                  <p className="text-muted">{item.phone}</p>
                </td>
                <td className="capitalize">{item.kind}</td>
                <td>
                  {item.property_title || item.subject || item.property_type || "—"}
                  {item.market_slug ? ` · ${item.market_slug}` : ""}
                  <p className="text-xs text-muted">{formatDate(item.created_at)}</p>
                </td>
                <td><StatusPill value={item.status} /></td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <a href={`tel:${formatPhoneForTel(item.phone)}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">Call</a>
                    <a
                      href={whatsappUrl(item.phone, `Hello ${item.name}, this is Anupam Properties regarding your enquiry.`)}
                      className="btn btn-outline min-h-9 px-3 py-1 text-xs"
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
