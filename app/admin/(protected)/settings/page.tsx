import AdminPageHeader from "@/components/admin/AdminPageHeader";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { isDholeraEnabled } from "@/lib/queries";
import type { SiteSettings } from "@/lib/types";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const settings = { ...DEFAULT_SETTINGS, ...(data || {}) } as SiteSettings;
  const dholeraEnabled = await isDholeraEnabled();

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        description="Update the business name, phone numbers, WhatsApp, office addresses, maps, social links and footer text used across the website."
      />
      {params.saved ? <p className="mt-3 text-sm text-green-800">Settings saved.</p> : null}
      <SettingsForm settings={settings} dholeraEnabled={dholeraEnabled} />
    </div>
  );
}
