import { createHmac, timingSafeEqual } from "crypto";

export const LOCAL_ADMIN_COOKIE = "ap_local_admin";
export const LOCAL_ADMIN_USER_ID = "00000000-0000-4000-8000-000000000001";

export function localAdminEmail() {
  return process.env.LOCAL_ADMIN_EMAIL || "admin@anupam.properties";
}

export function localAdminPassword() {
  return process.env.LOCAL_ADMIN_PASSWORD || "Anupam@Temp2026";
}

function sessionSecret() {
  return process.env.LOCAL_SESSION_SECRET || "anupam-local-preview-secret";
}

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("hex");
}

export function createLocalAdminToken() {
  const expires = String(Date.now() + 1000 * 60 * 60 * 24 * 7);
  return `${expires}.${sign(expires)}`;
}

export function isValidLocalAdminToken(token?: string | null) {
  if (!token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!Number.isFinite(Number(expires)) || Number(expires) < Date.now()) return false;
  const expected = sign(expires);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function credentialsMatch(email: string, password: string) {
  return email === localAdminEmail() && password === localAdminPassword();
}
