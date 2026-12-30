import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteVisitorLead, updateVisitorLead } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatPhoneForTel } from "@/lib/format";
import { getVisitorLead } from "@/lib/visitor-leads";
import { whatsappUrl } from "@/lib/whatsapp";

export default function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminLeadDetailContent params={params} />
    </AdminSuspense>
  );
}

async function AdminLeadDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const lead = await getVisitorLead(supabase, id);
  if (!lead) notFound();

  return (
    <div>
      <AdminPageHeader
        title={lead.name}
        description="Review this lead, see where the form was submitted, then call or WhatsApp the person."
        extra={
          <>
            <StatusPill value={lead.status} />
            <a href={`tel:${formatPhoneForTel(lead.phone)}`} className="btn btn-gold">
              Call
            </a>
            <a
              href={whatsappUrl(lead.phone, `Hello ${lead.name}, this is Anupam Properties.`)}
              className="btn btn-outline"
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </>
        }
      />
      <div className="card mt-6 space-y-2 p-5 text-sm">
        <p>Phone: {lead.phone}</p>
        <p>Email: {lead.email || "—"}</p>
        <p>Submitted: {formatDate(lead.created_at)}</p>
        <p>Submitted from: {lead.source_label}</p>
        <p>
          Page:{" "}
          {lead.source_path ? (
            <Link href={lead.source_path} className="text-gold-deep">
              {lead.source_path}
            </Link>
          ) : (
            "—"
          )}
        </p>
        {lead.property_title ? <p>Property: {lead.property_title}</p> : null}
      </div>
      <form action={updateVisitorLead} className="card mt-6 grid gap-3 p-5">
        <input type="hidden" name="id" value={lead.id} />
        <input type="hidden" name="storage" value={lead.storage} />
        <select className="field" name="status" defaultValue={lead.status}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="interested">Interested</option>
          <option value="follow_up">Follow-up</option>
          <option value="closed">Closed</option>
        </select>
        <AdminSubmitButton className="btn btn-gold">Save status</AdminSubmitButton>
      </form>
      <form action={deleteVisitorLead} className="mt-4">
        <input type="hidden" name="id" value={lead.id} />
        <input type="hidden" name="storage" value={lead.storage} />
        <ConfirmSubmit className="btn btn-dark" message="Delete this lead?">
          Delete lead
        </ConfirmSubmit>
      </form>
    </div>
  );
}
