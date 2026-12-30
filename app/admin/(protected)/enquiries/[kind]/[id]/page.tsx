import { notFound } from "next/navigation";
import { deleteEnquiry, updateEnquiry } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatPhoneForTel } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";

export default function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  return (
    <AdminSuspense>
      <EnquiryDetailContent params={params} />
    </AdminSuspense>
  );
}

async function EnquiryDetailContent({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;
  const { supabase } = await requireAdmin();
  const table =
    kind === "seller" ? "seller_enquiries" : kind === "general" ? "general_enquiries" : "property_enquiries";
  const { data } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const { data: notes } = await supabase
    .from("enquiry_notes")
    .select("*")
    .eq("enquiry_kind", kind)
    .eq("enquiry_id", id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title={data.name}
        description="Review this enquiry, call or WhatsApp the person, update the status, and keep a private note for the team."
        extra={
          <>
            <StatusPill value={data.status} />
            <a href={`tel:${formatPhoneForTel(data.phone)}`} className="btn btn-gold">Call</a>
            <a
              href={whatsappUrl(data.phone, `Hello ${data.name}, this is Anupam Properties regarding your enquiry.`)}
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
        <p>Phone: {data.phone}</p>
        <p>Email: {data.email || "—"}</p>
        <p>Submitted: {formatDate(data.created_at)}</p>
        {data.property_title ? <p>Property: {data.property_title}</p> : null}
        {data.location_name ? <p>Location: {data.location_name}</p> : null}
        {data.category_name ? <p>Category: {data.category_name}</p> : null}
        {data.market_slug ? <p>Market: {data.market_slug}</p> : null}
        {data.budget ? <p>Budget: {data.budget}</p> : null}
        {data.subject ? <p>Subject: {data.subject}</p> : null}
        {data.property_type ? <p>Property type: {data.property_type}</p> : null}
        {data.location ? <p>Seller location: {data.location}</p> : null}
        {data.area ? <p>Area: {data.area}</p> : null}
        {data.expected_price ? <p>Expected price: {data.expected_price}</p> : null}
        {data.message ? <p>Message: {data.message}</p> : null}
        {data.description ? <p>Description: {data.description}</p> : null}
        {Array.isArray(data.photo_urls) && data.photo_urls.length ? (
          <div className="flex flex-wrap gap-2 pt-2">
            {data.photo_urls.map((url: string) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" className="h-20 w-28 object-cover" />
            ))}
          </div>
        ) : null}
      </div>
      <form action={updateEnquiry} className="card mt-6 grid gap-3 p-5">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <select className="field" name="status" defaultValue={data.status}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="interested">Interested</option>
          <option value="follow_up">Follow-up</option>
          <option value="closed">Closed</option>
        </select>
        <textarea className="field min-h-24" name="note" placeholder="Private team note" />
        <AdminSubmitButton className="btn btn-gold">Save update</AdminSubmitButton>
      </form>
      <form action={deleteEnquiry} className="mt-4">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <ConfirmSubmit className="btn btn-dark" message="Delete this enquiry and its notes?">
          Delete enquiry
        </ConfirmSubmit>
      </form>
      <div className="mt-6 space-y-3">
        {(notes || []).map((note: { id: string; note: string; created_at: string }) => (
          <div key={note.id} className="card p-4 text-sm">
            <p>{note.note}</p>
            <p className="mt-1 text-muted">{formatDate(note.created_at)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
