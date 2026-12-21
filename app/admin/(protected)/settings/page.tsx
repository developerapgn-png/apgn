import { sendTestEnquiryAlert } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import HashScroll from "@/components/admin/HashScroll";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { fallbackEnquiryAlertEmail, normalizeAlertEmail } from "@/lib/private-settings";
import { isDholeraEnabled } from "@/lib/queries";
import type { SiteSettings } from "@/lib/types";

export default function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; alert?: string }>;
}) {
  return (
    <AdminSuspense>
      <AdminSettingsContent searchParams={searchParams} />
    </AdminSuspense>
  );
}

async function AdminSettingsContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; alert?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const { data: privateSettings } = await supabase
    .from("private_settings")
    .select("enquiry_alert_email")
    .eq("id", 1)
    .maybeSingle();
  const settings = { ...DEFAULT_SETTINGS, ...(data || {}) } as SiteSettings;
  const dholeraEnabled = await isDholeraEnabled();
  const enquiryAlertEmail =
    normalizeAlertEmail(privateSettings?.enquiry_alert_email) || fallbackEnquiryAlertEmail();

  return (
    <div>
      <HashScroll />
      <AdminPageHeader
        title="Settings"
        description="Update the business name, phone numbers, WhatsApp, office addresses, maps, social links, enquiry alerts and footer text used across the website."
      />
      {params.saved ? <p className="mt-3 text-sm text-green-800">Settings saved.</p> : null}
      {params.alert === "sent" ? (
        <p className="mt-3 text-sm text-green-800">Test enquiry alert sent.</p>
      ) : null}
      {params.alert === "error" ? (
        <p className="mt-3 text-sm text-red-700">Unable to send the test enquiry alert. Check the Resend API key and sender domain.</p>
      ) : null}
      <SettingsForm
        settings={settings}
        dholeraEnabled={dholeraEnabled}
        enquiryAlertEmail={enquiryAlertEmail}
      />
      <form action={sendTestEnquiryAlert} className="card mt-4 p-5">
        <p className="text-sm text-muted">Send a test email to the saved enquiry alert address.</p>
        <button className="btn btn-dark mt-3" type="submit">
          Send test alert
        </button>
      </form>
    </div>
  );
}
