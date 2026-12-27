"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeInternalPath } from "@/lib/security";
import { hasVisitorAccess, VISITOR_ACCESS_COOKIE } from "@/lib/visitor-access";
import { addFavoriteSlug, clearFavoriteSlugs, readFavoriteSlugs } from "@/lib/visitor-favorites";

export async function signOutVisitor(formData: FormData) {
  const cookieStore = await cookies();
  cookieStore.delete(VISITOR_ACCESS_COOKIE);
  await clearFavoriteSlugs();
  const next = safeInternalPath(String(formData.get("next") || "")) || "/";
  redirect(next);
}

export async function saveVisitorFavorite(slug: string) {
  if (!(await hasVisitorAccess())) return;
  await addFavoriteSlug(slug);
}

export async function recordVisitorPropertyInterest(slug: string) {
  if (!(await hasVisitorAccess())) return false;
  const current = await readFavoriteSlugs();
  if (current.includes(slug.trim())) return false;
  await addFavoriteSlug(slug);
  return true;
}
