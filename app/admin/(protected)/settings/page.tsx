import { sendTestEnquiryAlert } from "@/app/actions/admin";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import HashScroll from "@/components/admin/HashScroll";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { fallbackEnquiryAlertEmail, normalizeAlertEmail } from "@/lib/private-settings";
import { isDholeraEnabled } from "@/lib/queries";
import type { SiteSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  return (
    <AdminSuspense>
      <AdminSettingsContent />
    </AdminSuspense>
  );
}

async function AdminSettingsContent() {
  const { supabase } = await requireAdmin();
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
        title="Phone and office"
        description="Update the phone numbers, WhatsApp, office addresses, maps, social links and enquiry email used across the website."
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Change only the details that should appear on the website.",
            "Put one phone number on each line.",
            "Click Save settings at the bottom when you are finished.",
          ]}
        />
      </div>
      <SettingsForm
        settings={settings}
        dholeraEnabled={dholeraEnabled}
        enquiryAlertEmail={enquiryAlertEmail}
      />
      <form action={sendTestEnquiryAlert} className="card mt-4 p-5">
        <p className="text-sm text-muted">Send a test email to the saved enquiry alert address.</p>
        <AdminSubmitButton className="btn btn-dark mt-3">Send test alert</AdminSubmitButton>
      </form>
    </div>
  );
}
