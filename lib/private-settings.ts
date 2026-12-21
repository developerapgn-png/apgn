import "server-only";
import { DEFAULT_ENQUIRY_ALERT_EMAIL } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAlertEmail(value: string | null | undefined) {
  const email = String(value || "").trim().toLowerCase();
  return EMAIL_PATTERN.test(email) ? email : null;
}

export function fallbackEnquiryAlertEmail() {
  return (
    normalizeAlertEmail(process.env.ENQUIRY_ALERT_EMAIL) ||
    DEFAULT_ENQUIRY_ALERT_EMAIL
  );
}

export async function getEnquiryAlertEmail() {
  if (hasSupabaseEnv() && !hasServiceRoleEnv()) {
    return fallbackEnquiryAlertEmail();
  }

  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("private_settings")
      .select("enquiry_alert_email")
      .eq("id", 1)
      .maybeSingle();
    return normalizeAlertEmail(data?.enquiry_alert_email) || fallbackEnquiryAlertEmail();
  } catch (error) {
    console.error("Unable to read enquiry alert email.", error);
    return fallbackEnquiryAlertEmail();
  }
}
