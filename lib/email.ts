import "server-only";
import { Resend } from "resend";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { getSiteUrl, hasResendEnv } from "@/lib/env";
import { getEnquiryAlertEmail } from "@/lib/private-settings";
import { escapeHtml } from "@/lib/sanitize-html";

type EnquiryAlertInput = {
  kind: "property" | "general" | "seller" | "lead" | "test";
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

const LIVE_SITE_URL = "https://www.anupamproperty.com";

function fromAddress() {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Anupam Properties <alerts@anupamproperty.com>";
}

function publicSiteUrl() {
  const site = getSiteUrl();
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(site)) return LIVE_SITE_URL;
  return site;
}

function kindLabel(kind: EnquiryAlertInput["kind"]) {
  if (kind === "property") return "Property enquiry";
  if (kind === "seller") return "Seller enquiry";
  if (kind === "lead") return "Property access lead";
  if (kind === "test") return "Test enquiry alert";
  return "General enquiry";
}

function kindIntro(kind: EnquiryAlertInput["kind"]) {
  if (kind === "property") return "A visitor asked about a listed property.";
  if (kind === "seller") return "A seller submitted property details from the website.";
  if (kind === "lead") return "A visitor shared contact details to view property listings.";
  if (kind === "test") return "This is a test alert from Admin Settings. No visitor submitted this form.";
  return "A visitor sent a message from the website contact form.";
}

function hasValue(value: string | number | null | undefined) {
  return value != null && value !== "";
}

function textRow(label: string, value: string | number | null | undefined) {
  if (!hasValue(value)) return "";
  return `${label}: ${value}`;
}

function htmlValue(value: string) {
  return escapeHtml(value).replace(/\n/g, "<br />");
}

function phoneCell(phone: string) {
  const href = phone.replace(/[^\d+]/g, "");
  if (!href) return htmlValue(phone);
  return `<a href="tel:${escapeHtml(href)}" style="color:#333333;text-decoration:none;">${htmlValue(phone)}</a>`;
}

function emailCell(email: string) {
  return `<a href="mailto:${escapeHtml(email)}" style="color:#8a6d28;text-decoration:none;">${htmlValue(email)}</a>`;
}

function detailRows(input: EnquiryAlertInput) {
  const rows: Array<[string, string]> = [];
  if (hasValue(input.name)) rows.push(["Name", htmlValue(String(input.name))]);
  if (hasValue(input.phone)) rows.push(["Phone", phoneCell(String(input.phone))]);
  if (hasValue(input.email)) rows.push(["Email", emailCell(String(input.email))]);
  if (hasValue(input.subject)) rows.push(["Subject", htmlValue(String(input.subject))]);
  if (hasValue(input.propertyTitle)) rows.push(["Property", htmlValue(String(input.propertyTitle))]);
  if (hasValue(input.category)) rows.push(["Category", htmlValue(String(input.category))]);
  if (hasValue(input.location)) rows.push(["Location", htmlValue(String(input.location))]);
  if (hasValue(input.budget)) rows.push(["Budget", htmlValue(String(input.budget))]);
  if (hasValue(input.propertyType)) rows.push(["Property type", htmlValue(String(input.propertyType))]);
  if (hasValue(input.area)) rows.push(["Area", htmlValue(String(input.area))]);
  if (hasValue(input.expectedPrice)) rows.push(["Expected price", htmlValue(String(input.expectedPrice))]);
  if (input.photoCount) rows.push(["Photographs", htmlValue(String(input.photoCount))]);

  return rows
    .map(
      ([label, value], index) => `
        <tr>
          <td style="padding:14px 0;border-top:${index === 0 ? "0" : "1px solid #e1e3e6"};width:132px;color:#5c5f63;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:14px 0;border-top:${index === 0 ? "0" : "1px solid #e1e3e6"};color:#333333;font-size:16px;line-height:1.5;vertical-align:top;">${value}</td>
        </tr>`,
    )
    .join("");
}

function buildHtml(input: EnquiryAlertInput, adminUrl: string, siteUrl: string) {
  const brand = escapeHtml(DEFAULT_SETTINGS.business_name);
  const tagline = escapeHtml(DEFAULT_SETTINGS.tagline);
  const label = escapeHtml(kindLabel(input.kind));
  const intro = escapeHtml(kindIntro(input.kind));
  const message = hasValue(input.message)
    ? `
      <tr>
        <td style="padding:8px 32px 0;">
          <p style="margin:0 0 8px;color:#5c584f;font-size:13px;letter-spacing:0.04em;text-transform:uppercase;">Message</p>
          <div style="padding:16px 18px;background:#ffffff;border:1px solid #e1e3e6;color:#333333;font-size:16px;line-height:1.6;">${htmlValue(String(input.message))}</div>
        </td>
      </tr>`
    : "";

  return `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4f5f6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f6;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #d8d0c2;">
            <tr>
              <td style="padding:28px 32px 24px;background:#3d3d3d;">
                <p style="margin:0;color:#c4a35a;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.18em;text-transform:uppercase;">${brand}</p>
                <p style="margin:8px 0 0;color:#b7b1a6;font-family:Arial,sans-serif;font-size:13px;">${tagline}</p>
              </td>
            </tr>
            <tr>
              <td style="height:4px;background:#c4a35a;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 32px 8px;font-family:Arial,sans-serif;">
                <p style="margin:0 0 8px;color:#8a6d28;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">New website alert</p>
                <h1 style="margin:0 0 10px;color:#333333;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;font-weight:normal;">${label}</h1>
                <p style="margin:0;color:#5c584f;font-size:15px;line-height:1.6;">${intro}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 32px 8px;font-family:Arial,sans-serif;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${detailRows(input)}
                </table>
              </td>
            </tr>
            ${message}
            <tr>
              <td style="padding:28px 32px 32px;font-family:Arial,sans-serif;">
                <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:12px 22px;background:#c4a35a;color:#333333;font-size:14px;font-weight:bold;text-decoration:none;">Open enquiries in admin</a>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background:#3d3d3d;font-family:Arial,sans-serif;">
                <p style="margin:0;color:#b7b1a6;font-size:12px;line-height:1.6;">
                  ${brand}<br />
                  <a href="${escapeHtml(siteUrl)}" style="color:#c4a35a;text-decoration:none;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ""))}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();
}

export async function sendEnquiryAlert(input: EnquiryAlertInput) {
  if (!hasResendEnv()) {
    console.error("Enquiry alert skipped because RESEND_API_KEY is not configured.");
    return { ok: false, skipped: true as const };
  }

  const to = await getEnquiryAlertEmail();
  const site = publicSiteUrl();
  const title = `${kindLabel(input.kind)} · ${DEFAULT_SETTINGS.business_name}`;
  const adminUrl = `${site}${input.kind === "lead" ? "/admin/leads" : "/admin/enquiries"}`;
  const replyTo = input.email && input.email.includes("@") ? input.email : undefined;
  const html = buildHtml(input, adminUrl, site);

  const text = [
    DEFAULT_SETTINGS.business_name,
    kindLabel(input.kind),
    kindIntro(input.kind),
    "",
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
    "",
    `Admin: ${adminUrl}`,
  ]
    .filter((line, index, lines) => line || (index > 0 && lines[index - 1]))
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
