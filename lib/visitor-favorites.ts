import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";

export const VISITOR_FAVORITES_COOKIE = "anupam_favs";
const MAX_FAVORITES = 24;
const ACCESS_DAYS = 180;

function accessSecret() {
  return (
    process.env.VISITOR_ACCESS_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "local-dev-visitor-access"
  );
}

function sign(value: string) {
  return createHmac("sha256", accessSecret()).update(value).digest("hex");
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function parseFavoriteSlugs(token: string | undefined | null) {
  if (!token) return [] as string[];
  const parts = token.split(".");
  if (parts.length !== 2) return [];
  const [payload, signature] = parts;
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return [];
  return payload
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean)
    .slice(0, MAX_FAVORITES);
}

export function createFavoritesToken(slugs: string[]) {
  const payload = [...new Set(slugs.map((slug) => slug.trim()).filter(Boolean))].slice(0, MAX_FAVORITES).join(",");
  return `${payload}.${sign(payload)}`;
}

export function favoritesCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ACCESS_DAYS * 24 * 60 * 60,
  };
}

export async function readFavoriteSlugs() {
  await io();
  const cookieStore = await cookies();
  return parseFavoriteSlugs(cookieStore.get(VISITOR_FAVORITES_COOKIE)?.value);
}

export async function addFavoriteSlug(slug: string) {
  const clean = slug.trim();
  if (!clean) return;
  const cookieStore = await cookies();
  const current = parseFavoriteSlugs(cookieStore.get(VISITOR_FAVORITES_COOKIE)?.value);
  if (current.includes(clean)) return;
  cookieStore.set(VISITOR_FAVORITES_COOKIE, createFavoritesToken([clean, ...current]), favoritesCookieOptions());
}

export async function clearFavoriteSlugs() {
  const cookieStore = await cookies();
  cookieStore.delete(VISITOR_FAVORITES_COOKIE);
}
