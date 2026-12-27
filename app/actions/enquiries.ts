"use server";

import { redirect } from "next/navigation";
import { sendEnquiryAlert } from "@/lib/email";
import { createPublicClient } from "@/lib/supabase/public";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";
import { requestIp, safeInternalPath, tooManyHits } from "@/lib/security";
import {
  generalEnquirySchema,
  propertyEnquirySchema,
  sellerEnquirySchema,
} from "@/lib/validations";
import { addFavoriteSlug } from "@/lib/visitor-favorites";

export type ActionState = {
  ok: boolean;
  message: string;
};

function finish(formData: FormData, state: ActionState): ActionState {
  const next = safeInternalPath(String(formData.get("next") || ""));
  if (next) {
    const url = new URL(next, "http://localhost");
    url.searchParams.set("enquiry", state.ok ? "success" : "error");
    url.searchParams.set("message", state.message);
    redirect(`${url.pathname}${url.search}${url.hash}`);
  }
  return state;
}

function enquiryWriter() {
  if (!hasSupabaseEnv() || hasServiceRoleEnv()) return createAdminClient();
  return createPublicClient();
}

async function tooManyRecent(phone: string) {
  const ip = await requestIp();
  if (tooManyHits(`enquiry:${ip}`, 8, 60 * 60 * 1000)) return true;
  if (!hasServiceRoleEnv() && hasSupabaseEnv()) return false;
  const admin = enquiryWriter();
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const tables = ["property_enquiries", "general_enquiries", "seller_enquiries"] as const;
  let total = 0;
  for (const table of tables) {
    const { count } = await admin
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("phone", phone)
      .gte("created_at", since);
    total += count || 0;
  }
  return total >= 5;
}

export async function submitPropertyEnquiry(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = propertyEnquirySchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
    budget: formData.get("budget") || "",
    message: formData.get("message") || "",
    propertyId: formData.get("propertyId"),
    website: formData.get("website") || "",
  });

  if (!parsed.success) {
    return finish(formData, { ok: false, message: parsed.error.issues[0]?.message || "Please check the form." });
  }
  if (parsed.data.website) {
    return finish(formData, { ok: true, message: "Thank you. We will contact you shortly." });
  }
  if (await tooManyRecent(parsed.data.phone)) {
    return finish(formData, { ok: false, message: "Too many enquiries from this number. Please try again later." });
  }

  const reader = createPublicClient();
  const supabase = enquiryWriter();
  if (!reader || !supabase) {
    return finish(formData, { ok: false, message: "Unable to save the enquiry right now." });
  }

  const { data: property } = await reader
    .from("properties")
    .select("id, title, slug, publish_status, markets ( slug, name ), property_categories ( name ), locations ( name )")
    .eq("id", parsed.data.propertyId)
    .eq("publish_status", "published")
    .maybeSingle();

  if (!property) {
    return finish(formData, { ok: false, message: "This property is no longer available for enquiry." });
  }

  const market = Array.isArray(property.markets) ? property.markets[0] : property.markets;
  const category = Array.isArray(property.property_categories)
    ? property.property_categories[0]
    : property.property_categories;
  const location = Array.isArray(property.locations) ? property.locations[0] : property.locations;

  const { error } = await supabase.from("property_enquiries").insert({
    property_id: property.id,
    property_title: property.title,
    location_name: location?.name || null,
    category_name: category?.name || null,
    market_slug: market?.slug || null,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    budget: parsed.data.budget || null,
    message: parsed.data.message || null,
  });

  if (error) {
    return finish(formData, { ok: false, message: "Could not save your enquiry. Please try again." });
  }

  if (property.slug) await addFavoriteSlug(String(property.slug));

  await sendEnquiryAlert({
    kind: "property",
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    budget: parsed.data.budget || null,
    message: parsed.data.message || null,
    propertyTitle: property.title,
    location: location?.name || null,
    category: category?.name || null,
  });

  return finish(formData, { ok: true, message: "Thank you. Your property enquiry has been received." });
}

export async function submitGeneralEnquiry(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = generalEnquirySchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
    subject: formData.get("subject") || "",
    message: formData.get("message"),
    market: formData.get("market") || "",
    website: formData.get("website") || "",
  });

  if (!parsed.success) {
    return finish(formData, { ok: false, message: parsed.error.issues[0]?.message || "Please check the form." });
  }
  if (parsed.data.website) {
    return finish(formData, { ok: true, message: "Thank you. We will contact you shortly." });
  }
  if (await tooManyRecent(parsed.data.phone)) {
    return finish(formData, { ok: false, message: "Too many enquiries from this number. Please try again later." });
  }

  const supabase = enquiryWriter();
  if (!supabase) return finish(formData, { ok: false, message: "Unable to save the enquiry right now." });

  const { error } = await supabase.from("general_enquiries").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    subject: parsed.data.subject || null,
    message: parsed.data.message,
    market_slug: parsed.data.market || null,
  });

  if (error) return finish(formData, { ok: false, message: "Could not save your enquiry. Please try again." });

  await sendEnquiryAlert({
    kind: "general",
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    subject: parsed.data.subject || null,
    message: parsed.data.message,
  });

  return finish(formData, { ok: true, message: "Thank you. Your enquiry has been received." });
}

export async function submitSellerEnquiry(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = sellerEnquirySchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
    propertyType: formData.get("propertyType"),
    location: formData.get("location"),
    area: formData.get("area") || "",
    expectedPrice: formData.get("expectedPrice") || "",
    description: formData.get("description") || "",
    website: formData.get("website") || "",
  });

  if (!parsed.success) {
    return finish(formData, { ok: false, message: parsed.error.issues[0]?.message || "Please check the form." });
  }
  if (parsed.data.website) {
    return finish(formData, { ok: true, message: "Thank you. We will contact you shortly." });
  }
  if (await tooManyRecent(parsed.data.phone)) {
    return finish(formData, { ok: false, message: "Too many submissions from this number. Please try again later." });
  }

  const photoUrls = String(formData.get("photoUrls") || "")
    .split("\n")
    .map((item) => item.trim())
    .filter((item) => /^https:\/\/res\.cloudinary\.com\//.test(item))
    .slice(0, 6);

  const supabase = enquiryWriter();
  if (!supabase) return finish(formData, { ok: false, message: "Unable to save the submission right now." });

  const { error } = await supabase.from("seller_enquiries").insert({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    property_type: parsed.data.propertyType,
    location: parsed.data.location,
    area: parsed.data.area || null,
    expected_price: parsed.data.expectedPrice || null,
    description: parsed.data.description || null,
    photo_urls: photoUrls,
  });

  if (error) return finish(formData, { ok: false, message: "Could not save your submission. Please try again." });

  await sendEnquiryAlert({
    kind: "seller",
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    propertyType: parsed.data.propertyType,
    location: parsed.data.location,
    area: parsed.data.area || null,
    expectedPrice: parsed.data.expectedPrice || null,
    message: parsed.data.description || null,
    photoCount: photoUrls.length,
  });

  return finish(formData, { ok: true, message: "Thank you. Your property details have been received." });
}
