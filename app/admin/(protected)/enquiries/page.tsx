import { Suspense } from "react";
import Link from "next/link";
import { bulkEnquiries } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import SelectAll from "@/components/admin/SelectAll";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatPhoneForTel } from "@/lib/format";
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
    <Suspense fallback={<p>Loading enquiries...</p>}>
      <AdminEnquiriesContent searchParams={searchParams} />
    </Suspense>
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
  return (data || []).map((item: EnquiryRow) => ({ ...item, kind }));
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
        title="Enquiries"
        description="Read incoming buyer, seller and general messages. Call or WhatsApp the person, update the status, add a private note, or export the list."
        extra={<a href={exportHref} className="btn btn-outline">Export CSV</a>}
      />
      <p className="mt-3 text-sm text-muted">{rows.length} {rows.length === 1 ? "enquiry" : "enquiries"} shown</p>
      <form className="mt-4 grid gap-3 border border-line bg-card p-4 md:grid-cols-5">
        <select className="field" name="kind" defaultValue={kind}>
          <option value="all">All types</option>
          <option value="property">Property</option>
          <option value="general">General</option>
          <option value="seller">Seller</option>
        </select>
        <select className="field" name="status" defaultValue={params.status || ""}>
          <option value="">Any status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="interested">Interested</option>
          <option value="follow_up">Follow-up</option>
          <option value="closed">Closed</option>
        </select>
        <select className="field" name="market" defaultValue={params.market || ""}>
          <option value="">Any market</option>
          <option value="yeida">YEIDA</option>
          <option value="dholera">Dholera</option>
        </select>
        <input className="field" name="q" placeholder="Search name or phone" defaultValue={params.q} />
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-gold" type="submit">Apply filters</button>
          <Link href="/admin/enquiries" className="btn btn-outline">Clear filters</Link>
        </div>
      </form>

      {kind !== "all" ? (
        <form id="bulk-enquiries" action={bulkEnquiries} className="mt-5 flex flex-wrap gap-2">
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="next" value={next} />
          <button className="btn btn-outline" name="intent" value="contacted" type="submit">Mark contacted</button>
          <button className="btn btn-outline" name="intent" value="interested" type="submit">Mark interested</button>
          <button className="btn btn-outline" name="intent" value="follow_up" type="submit">Mark follow-up</button>
          <button className="btn btn-outline" name="intent" value="closed" type="submit">Mark closed</button>
          <ConfirmSubmit className="btn btn-dark" name="intent" value="delete" message="Delete the selected enquiries?">
            Delete selected
          </ConfirmSubmit>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">Choose one enquiry type to use bulk actions.</p>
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
