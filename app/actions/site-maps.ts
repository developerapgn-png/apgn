"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteCloudinaryImage } from "@/lib/cloudinary";
import { revalidatePublicContent } from "@/lib/revalidate";
import { getSiteMap, isSafeCtaUrl, listSiteMaps, saveSiteMaps, type SiteMapItem } from "@/lib/site-maps";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function refresh() {
  revalidatePublicContent();
  revalidatePath("/admin/site-maps");
  revalidatePath("/site-maps");
}

async function currentMaps() {
  await requireAdmin();
  return listSiteMaps();
}

function readMapForm(formData: FormData, existing?: SiteMapItem | null): SiteMapItem {
  const heading = str(formData, "heading");
  if (heading.length < 2) throw new Error("Enter a heading for this map.");
  const ctaText = str(formData, "cta_text");
  const ctaUrl = str(formData, "cta_url");
  if ((ctaText && !ctaUrl) || (!ctaText && ctaUrl)) {
    throw new Error("Add both the button text and the button link, or leave both empty.");
  }
  if (ctaUrl && !isSafeCtaUrl(ctaUrl)) {
    throw new Error("Use a website path such as /contact, or a full https link.");
  }
  return {
    id: existing?.id || randomUUID(),
    heading,
    description: str(formData, "description"),
    image_url: str(formData, "image_url") || existing?.image_url || null,
    image_public_id: str(formData, "image_public_id") || existing?.image_public_id || null,
    google_map_location: str(formData, "google_map_location") || null,
    cta_text: ctaText || null,
    cta_url: ctaUrl || null,
    sort_order: existing?.sort_order || 0,
    is_published: formData.get("is_published") === "true" || formData.get("is_published") === "on",
  };
}

export async function createSiteMap(formData: FormData) {
  const maps = await currentMaps();
  const item = readMapForm(formData);
  item.sort_order = maps.length + 1;
  await saveSiteMaps([...maps, item]);
  refresh();
  redirect("/admin/site-maps?saved=1");
}

export async function updateSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  const existing = maps.find((item) => item.id === id) || (await getSiteMap(id));
  if (!existing) throw new Error("This map could not be found.");
  const next = readMapForm(formData, existing);
  if (existing.image_public_id && next.image_public_id !== existing.image_public_id) {
    await deleteCloudinaryImage(existing.image_public_id);
  }
  await saveSiteMaps(maps.map((item) => (item.id === id ? next : item)));
  refresh();
  redirect("/admin/site-maps?saved=1");
}

export async function deleteSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  const existing = maps.find((item) => item.id === id);
  if (existing?.image_public_id) await deleteCloudinaryImage(existing.image_public_id);
  await saveSiteMaps(maps.filter((item) => item.id !== id));
  refresh();
  redirect("/admin/site-maps?saved=1");
}

export async function toggleSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  await saveSiteMaps(
    maps.map((item) => (item.id === id ? { ...item, is_published: !item.is_published } : item)),
  );
  refresh();
  redirect("/admin/site-maps?saved=1");
}

export async function moveSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const maps = await currentMaps();
  const index = maps.findIndex((item) => item.id === id);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= maps.length) {
    redirect("/admin/site-maps");
  }
  const next = [...maps];
  const [item] = next.splice(index, 1);
  next.splice(nextIndex, 0, item);
  await saveSiteMaps(next);
  refresh();
  redirect("/admin/site-maps?saved=1");
}
