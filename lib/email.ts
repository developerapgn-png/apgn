import "server-only";
import { Resend } from "resend";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { getSiteUrl, hasResendEnv } from "@/lib/env";
import { getEnquiryAlertEmail } from "@/lib/private-settings";
import { escapeHtml } from "@/lib/sanitize-html";

type EnquiryAlertInput = {
  kind: "property" | "general" | "seller" | "test";
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  subject?: string | null;
  message?: string | null;
  propertyTitle?: string | null;
  location?: string | null;
  category?: string | null;
  budget?: string | null;
  propertyType?: string | null;
  area?: string | null;
  expectedPrice?: string | null;
  photoCount?: number;
};

function fromAddress() {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Anupam Properties <onboarding@resend.dev>";
}

function kindLabel(kind: EnquiryAlertInput["kind"]) {
  if (kind === "property") return "Property enquiry";
  if (kind === "seller") return "Seller enquiry";
  if (kind === "test") return "Test enquiry alert";
  return "General enquiry";
}

function row(label: string, value: string | number | null | undefined) {
  if (value == null || value === "") return "";
  return `<tr><td style="padding:6px 12px 6px 0;color:#6b6254;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#171717;">${escapeHtml(String(value))}</td></tr>`;
}

function textRow(label: string, value: string | number | null | undefined) {
  if (value == null || value === "") return "";
  return `${label}: ${value}`;
}

export async function sendEnquiryAlert(input: EnquiryAlertInput) {
  if (!hasResendEnv()) {
    console.error("Enquiry alert skipped because RESEND_API_KEY is not configured.");
    return { ok: false, skipped: true as const };
  }

  const to = await getEnquiryAlertEmail();
  const site = getSiteUrl();
  const title = `${kindLabel(input.kind)} · ${DEFAULT_SETTINGS.business_name}`;
  const adminUrl = `${site}/admin/enquiries`;
  const replyTo = input.email && input.email.includes("@") ? input.email : undefined;

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#171717;">
      <p style="margin:0 0 12px;font-size:18px;"><strong>${escapeHtml(kindLabel(input.kind))}</strong></p>
      <p style="margin:0 0 16px;">A new website form was submitted on ${escapeHtml(DEFAULT_SETTINGS.business_name)}.</p>
      <table style="border-collapse:collapse;">
        ${row("Name", input.name)}
        ${row("Phone", input.phone)}
        ${row("Email", input.email)}
        ${row("Subject", input.subject)}
        ${row("Property", input.propertyTitle)}
        ${row("Category", input.category)}
        ${row("Location", input.location)}
        ${row("Budget", input.budget)}
        ${row("Property type", input.propertyType)}
        ${row("Area", input.area)}
        ${row("Expected price", input.expectedPrice)}
        ${input.photoCount ? row("Photographs", input.photoCount) : ""}
        ${row("Message", input.message)}
      </table>
      <p style="margin:20px 0 0;"><a href="${escapeHtml(adminUrl)}">Open enquiries in admin</a></p>
    </div>
  `;

  const text = [
    kindLabel(input.kind),
    textRow("Name", input.name),
    textRow("Phone", input.phone),
    textRow("Email", input.email),
    textRow("Subject", input.subject),
    textRow("Property", input.propertyTitle),
    textRow("Category", input.category),
    textRow("Location", input.location),
    textRow("Budget", input.budget),
    textRow("Property type", input.propertyType),
    textRow("Area", input.area),
    textRow("Expected price", input.expectedPrice),
    input.photoCount ? textRow("Photographs", input.photoCount) : "",
    textRow("Message", input.message),
    `Admin: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: fromAddress(),
      to: [to],
      subject: title,
      html,
      text,
      replyTo,
    });

    if (error) {
      console.error("Enquiry alert email failed.", error);
      return { ok: false, skipped: false as const, error: error.message };
    }

    return { ok: true, skipped: false as const, id: data?.id || null, to };
  } catch (error) {
    console.error("Enquiry alert email failed.", error);
    return { ok: false, skipped: false as const };
  }
}
