import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

export const VISITOR_ACCESS_COOKIE = "anupam_visitor";
const ACCESS_DAYS = 180;

type VisitorToken = {
  id: string;
  exp: number;
};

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

export function createVisitorAccessToken(id: string) {
  const exp = Date.now() + ACCESS_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${id}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function readVisitorAccessToken(token: string | undefined | null): VisitorToken | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, expRaw, signature] = parts;
  if (!id || !expRaw || !signature) return null;
  const payload = `${id}.${expRaw}`;
  if (!safeEqual(signature, sign(payload))) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return null;
  return { id, exp };
}

export async function hasVisitorAccess() {
  await io();
  const cookieStore = await cookies();
  return Boolean(readVisitorAccessToken(cookieStore.get(VISITOR_ACCESS_COOKIE)?.value));
}

export function visitorAccessCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ACCESS_DAYS * 24 * 60 * 60,
  };
}
