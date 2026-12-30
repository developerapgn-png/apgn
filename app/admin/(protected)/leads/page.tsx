import Link from "next/link";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatPhoneForTel } from "@/lib/format";
import { listVisitorLeads } from "@/lib/visitor-leads";
import { whatsappUrl } from "@/lib/whatsapp";

export default function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminLeadsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminLeadsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const rows = await listVisitorLeads(supabase, params);

  return (
    <div>
      <AdminPageHeader
        title="Leads"
        description="People who shared their name, email and phone number to view Buy Property or a property page. The source column shows where they submitted the form."
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "New leads are visitors who just unlocked the listings.",
            "Open a name to see the page they came from, then call or WhatsApp.",
            "Update the status after the team has spoken with them.",
          ]}
        />
      </div>
      <form className="mt-4 grid gap-3 border border-line bg-white p-4 md:grid-cols-3" data-admin-skip-toast="true">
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
          <span className="mb-1 block text-sm font-medium">Search name, phone or email</span>
          <input className="field" name="q" placeholder="Type a name, phone or email" defaultValue={params.q} />
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <AdminSubmitButton className="btn btn-gold" skipToast>
            Show matching leads
          </AdminSubmitButton>
          <Link href="/admin/leads" className="btn btn-outline">
            Clear filters
          </Link>
        </div>
      </form>
      <p className="mt-3 text-sm text-muted">
        {rows.length} {rows.length === 1 ? "lead" : "leads"} shown
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2">Contact</th>
              <th>Submitted from</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={`${item.storage}-${item.id}`} className="border-b border-line">
                <td className="py-3">
                  <Link href={`/admin/leads/${item.id}`} className="font-medium">
                    {item.name}
                  </Link>
                  <p className="text-muted">{item.phone}</p>
                  <p className="text-muted">{item.email || "—"}</p>
                </td>
                <td>
                  {item.source_label}
                  <p className="text-xs text-muted">{item.source_path || "—"}</p>
                  <p className="text-xs text-muted">{formatDate(item.created_at)}</p>
                </td>
                <td>
                  <StatusPill value={item.status} />
                </td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <a href={`tel:${formatPhoneForTel(item.phone)}`} className="btn btn-outline min-h-9 px-3 py-1 text-xs">
                      Call
                    </a>
                    <a
                      href={whatsappUrl(item.phone, `Hello ${item.name}, this is Anupam Properties.`)}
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
