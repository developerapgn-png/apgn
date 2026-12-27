"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sendEnquiryAlert } from "@/lib/email";
import { requestIp, safeInternalPath, tooManyHits } from "@/lib/security";
import { normalizeIndianMobile } from "@/lib/indian-mobile";
import { visitorLeadSchema } from "@/lib/validations";
import {
  createVisitorAccessToken,
  VISITOR_ACCESS_COOKIE,
  visitorAccessCookieOptions,
} from "@/lib/visitor-access";
import { addFavoriteSlug } from "@/lib/visitor-favorites";
import { saveVisitorLead } from "@/lib/visitor-leads";

export type VisitorLeadState = {
  ok: boolean;
  message: string;
};

export async function submitVisitorLead(
  _prev: VisitorLeadState,
  formData: FormData,
): Promise<VisitorLeadState> {
  const parsed = visitorLeadSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: normalizeIndianMobile(String(formData.get("phone") || "")),
    sourcePath: formData.get("sourcePath"),
    sourceLabel: formData.get("sourceLabel"),
    propertySlug: formData.get("propertySlug") || "",
    propertyTitle: formData.get("propertyTitle") || "",
    website: formData.get("website") || "",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Please check the form." };
  }
  if (parsed.data.website) {
    return { ok: true, message: "Thank you." };
  }

  const ip = await requestIp();
  if (tooManyHits(`visitor-lead:${ip}`, 8, 60 * 60 * 1000)) {
    return { ok: false, message: "Too many attempts from this device. Please try again later." };
  }

  const next = safeInternalPath(parsed.data.sourcePath) || "/properties";
  const saved = await saveVisitorLead({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    sourcePath: next,
    sourceLabel: parsed.data.sourceLabel,
    propertySlug: parsed.data.propertySlug || null,
    propertyTitle: parsed.data.propertyTitle || null,
  });

  if (!saved.id) {
    return { ok: false, message: saved.error || "Could not save these details. Please try again." };
  }

  const cookieStore = await cookies();
  cookieStore.set(VISITOR_ACCESS_COOKIE, createVisitorAccessToken(saved.id), visitorAccessCookieOptions());
  if (parsed.data.propertySlug) await addFavoriteSlug(parsed.data.propertySlug);

  await sendEnquiryAlert({
    kind: "lead",
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    subject: parsed.data.sourceLabel,
    message: `Submitted from ${next}`,
    propertyTitle: parsed.data.propertyTitle || null,
  });

  redirect(next);
}
