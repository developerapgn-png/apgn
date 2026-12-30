"use client";

import { useState } from "react";
import { saveSettings } from "@/app/actions/admin";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ImageUploader from "@/components/admin/ImageUploader";
import type { SiteSettings } from "@/lib/types";

export default function SettingsForm({
  settings,
  dholeraEnabled,
  enquiryAlertEmail,
}: {
  settings: SiteSettings;
  dholeraEnabled: boolean;
  enquiryAlertEmail: string;
}) {
  const [logoUrl, setLogoUrl] = useState(settings.logo_url);
  const social = settings.social_links || {};

  return (
    <form action={saveSettings} className="card mt-6 grid gap-3 p-5">
      <label>
        <span className="mb-1 block text-sm font-medium">Business name</span>
        <input className="field" name="business_name" defaultValue={settings.business_name} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Tagline</span>
        <input className="field" name="tagline" defaultValue={settings.tagline} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Established year</span>
        <input className="field" type="number" name="established_year" defaultValue={settings.established_year} />
      </label>
      <div>
        <span className="mb-1 block text-sm font-medium">Logo</span>
        <input type="hidden" name="logo_url" value={logoUrl} />
        <ImageUploader folder="settings" multiple={false} onUploaded={({ url }) => setLogoUrl(url)} />
        <input
          className="field mt-2"
          value={logoUrl}
          onChange={(event) => setLogoUrl(event.target.value)}
          aria-label="Logo URL"
        />
      </div>
      <label>
        <span className="mb-1 block text-sm font-medium">Email</span>
        <input className="field" name="email" defaultValue={settings.email} />
      </label>
      <label id="enquiry-alert" className="scroll-mt-6">
        <span className="mb-1 block text-sm font-medium">Enquiry alert email</span>
        <input
          className="field"
          type="email"
          name="enquiry_alert_email"
          defaultValue={enquiryAlertEmail}
          required
        />
        <span className="mt-1 block text-sm text-muted">
          New property, contact and seller forms send an email alert to this address.
        </span>
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">WhatsApp number</span>
        <input className="field" name="whatsapp_number" defaultValue={settings.whatsapp_number} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Contact numbers, one per line</span>
        <textarea className="field min-h-28" name="phones" defaultValue={settings.phones.join("\n")} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Primary office label</span>
        <input className="field" name="primary_office_label" defaultValue={settings.primary_office_label} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Primary office address</span>
        <textarea className="field min-h-20" name="primary_office_address" defaultValue={settings.primary_office_address} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Additional office label</span>
        <input className="field" name="secondary_office_label" defaultValue={settings.secondary_office_label} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Additional office address</span>
        <textarea className="field min-h-20" name="secondary_office_address" defaultValue={settings.secondary_office_address} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Greater Noida Google Maps URL</span>
        <input className="field" name="primary_maps_url" defaultValue={settings.primary_maps_url || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Faridabad Google Maps URL</span>
        <input className="field" name="secondary_maps_url" defaultValue={settings.secondary_maps_url || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Greater Noida embed URL</span>
        <input className="field" name="primary_maps_embed_url" defaultValue={settings.primary_maps_embed_url || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Faridabad embed URL</span>
        <input className="field" name="secondary_maps_embed_url" defaultValue={settings.secondary_maps_embed_url || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Instagram URL</span>
        <input className="field" name="instagram" defaultValue={social.instagram || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Instagram reel URLs, optional</span>
        <textarea
          className="field min-h-24"
          name="instagram_reels"
          defaultValue={social.instagram_reels || ""}
          placeholder="https://www.instagram.com/reel/…"
        />
        <span className="mt-1 block text-sm text-muted">
          One permalink per line. Leave empty to load the latest reels from the Instagram profile above.
        </span>
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Facebook URL</span>
        <input className="field" name="facebook" defaultValue={social.facebook || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">X URL</span>
        <input className="field" name="x" defaultValue={social.x || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">YouTube URL</span>
        <input className="field" name="youtube" defaultValue={social.youtube || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">LinkedIn URL</span>
        <input className="field" name="linkedin" defaultValue={social.linkedin || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Other social media URL</span>
        <input className="field" name="other" defaultValue={social.other || ""} />
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Business hours</span>
        <input className="field" name="business_hours" defaultValue={settings.business_hours || ""} />
      </label>
      <label className="flex items-start gap-2 border border-line bg-card p-3">
        <input className="mt-1" type="checkbox" name="dholera_enabled" defaultChecked={dholeraEnabled} />
        <span>
          <span className="block text-sm font-medium">Show Dholera on the website</span>
          <span className="mt-1 block text-sm text-muted">
            Keep this off until Dholera should appear in navigation, listings and public pages.
          </span>
        </span>
      </label>
      <label>
        <span className="mb-1 block text-sm font-medium">Footer text</span>
        <textarea className="field min-h-20" name="footer_text" defaultValue={settings.footer_text || ""} />
      </label>
      <div className="border border-line bg-card p-3">
        <AdminSubmitButton className="btn btn-gold">Save settings</AdminSubmitButton>
      </div>
    </form>
  );
}
