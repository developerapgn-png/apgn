"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import {
  createLocalAdminToken,
  credentialsMatch,
  LOCAL_ADMIN_COOKIE,
} from "@/lib/local-auth";
import { changePasswordSchema, loginSchema } from "@/lib/validations";
import { requestIp, tooManyHits } from "@/lib/security";

export type AuthState = { message: string };

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message || "Invalid credentials." };
  }

  const ip = await requestIp();
  if (tooManyHits(`login:${ip}`, 8, 15 * 60 * 1000)) {
    return { message: "Too many sign-in attempts. Please try again later." };
  }

  if (!hasSupabaseEnv()) {
    if (!credentialsMatch(parsed.data.email, parsed.data.password)) {
      return { message: "Invalid email or password." };
    }
    const cookieStore = await cookies();
    cookieStore.set(LOCAL_ADMIN_COOKIE, createLocalAdminToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    redirect("/admin");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { message: "Invalid email or password." };
  }

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    return { message: "Unable to verify the session." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    await supabase.auth.signOut();
    return { message: "This account is not authorised for admin access." };
  }

  redirect("/admin");
}

export async function changePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message || "Check the password fields." };
  }

  const ip = await requestIp();
  if (tooManyHits(`password:${ip}`, 8, 15 * 60 * 1000)) {
    return { message: "Too many password attempts. Please try again later." };
  }

  if (!hasSupabaseEnv()) {
    return { message: "Password changes are available after the live admin account is connected." };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  if (!userId || !email) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", userId)
    .maybeSingle();
  if (!profile || profile.role !== "admin") {
    redirect("/admin/login?error=unauthorized");
  }

  const signInEmail = profile.email || email;
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: signInEmail,
    password: parsed.data.currentPassword,
  });
  if (signInError) {
    return { message: "Current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.newPassword });
  if (error) {
    return { message: error.message || "Unable to update the password." };
  }

  return { message: "Password updated. Use the new password the next time you sign in." };
}

export async function logoutAction() {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } else {
    const cookieStore = await cookies();
    cookieStore.delete(LOCAL_ADMIN_COOKIE);
  }
  redirect("/admin/login");
}
