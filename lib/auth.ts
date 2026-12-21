import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { LOCAL_ADMIN_USER_ID } from "@/lib/local-auth";

export async function requireAdmin() {
  // Session checks read Date.now() inside Supabase auth / local token validation.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, email, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    if (!hasSupabaseEnv() && userId === LOCAL_ADMIN_USER_ID) {
      return {
        supabase,
        userId,
        profile: {
          id: LOCAL_ADMIN_USER_ID,
          role: "admin",
          email: "admin@anupam.properties",
          full_name: "Site Admin",
        },
      };
    }
    redirect("/admin/login?error=unauthorized");
  }

  return { supabase, userId, profile };
}
