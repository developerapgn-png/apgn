"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withSaved } from "@/lib/admin-redirect";
import { requireAdmin } from "@/lib/auth";
import { deleteCloudinaryImage } from "@/lib/cloudinary";
import { revalidatePublicContent } from "@/lib/revalidate";
import {
  getSiteMap,
  isSafeCtaUrl,
  listSiteMaps,
  saveSiteMaps,
  type SiteMapItem,
} from "@/lib/site-maps";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function refresh() {
  revalidatePublicContent();
  revalidatePath("/admin/site-maps");
  revalidatePath("/site-maps");
  revalidatePath("/site-maps/[slug]", "page");
  revalidatePath("/site-maps/[slug]/[childSlug]", "page");
}

async function currentMaps() {
  await requireAdmin();
  return listSiteMaps();
}

function nextSortOrder(maps: SiteMapItem[], parentId: string | null) {
  const siblings = maps.filter((item) => (item.parent_id || null) === parentId);
  return siblings.length + 1;
}

function readMapForm(formData: FormData, maps: SiteMapItem[], existing?: SiteMapItem | null): SiteMapItem {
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

  const id = existing?.id || randomUUID();
  const hasChildren = maps.some((item) => item.parent_id === id);
  let parentId = str(formData, "parent_id") || null;
  if (hasChildren || parentId === id) parentId = null;
  if (parentId) {
    const parent = maps.find((item) => item.id === parentId);
    if (!parent || parent.parent_id) parentId = null;
  }

  return {
    id,
    parent_id: parentId,
    slug: existing?.slug || "",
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
  const item = readMapForm(formData, maps);
  item.sort_order = nextSortOrder(maps, item.parent_id);
  await saveSiteMaps([...maps, item]);
  refresh();
  redirect(withSaved("/admin/site-maps"));
}

export async function updateSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  const existing = maps.find((item) => item.id === id) || (await getSiteMap(id));
  if (!existing) throw new Error("This map could not be found.");
  const next = readMapForm(formData, maps, existing);
  if (existing.image_public_id && next.image_public_id !== existing.image_public_id) {
    await deleteCloudinaryImage(existing.image_public_id);
  }
  await saveSiteMaps(maps.map((item) => (item.id === id ? next : item)));
  refresh();
  redirect(withSaved("/admin/site-maps"));
}

export async function deleteSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  const removing = maps.filter((item) => item.id === id || item.parent_id === id);
  for (const item of removing) {
    if (item.image_public_id) await deleteCloudinaryImage(item.image_public_id);
  }
  const removeIds = new Set(removing.map((item) => item.id));
  await saveSiteMaps(maps.filter((item) => !removeIds.has(item.id)));
  refresh();
  redirect(withSaved("/admin/site-maps"));
}

export async function toggleSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const maps = await currentMaps();
  await saveSiteMaps(
    maps.map((item) => (item.id === id ? { ...item, is_published: !item.is_published } : item)),
  );
  refresh();
  redirect(withSaved("/admin/site-maps"));
}

export async function moveSiteMap(formData: FormData) {
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const maps = await currentMaps();
  const current = maps.find((item) => item.id === id);
  if (!current) redirect("/admin/site-maps");

  const parentId = current.parent_id || null;
  const siblings = maps
    .filter((item) => (item.parent_id || null) === parentId)
    .sort((a, b) => a.sort_order - b.sort_order);
  const index = siblings.findIndex((item) => item.id === id);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= siblings.length) {
    redirect("/admin/site-maps");
  }

  const reordered = [...siblings];
  const [item] = reordered.splice(index, 1);
  reordered.splice(nextIndex, 0, item);
  const order = new Map(reordered.map((row, rowIndex) => [row.id, rowIndex + 1]));
  await saveSiteMaps(maps.map((row) => (order.has(row.id) ? { ...row, sort_order: order.get(row.id)! } : row)));
  refresh();
  redirect(withSaved("/admin/site-maps"));
}

