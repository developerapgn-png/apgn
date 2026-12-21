import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { LOCAL_ADMIN_USER_ID } from "@/lib/local-auth";

export async function requireAdmin() {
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
