/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "@/lib/env";
import { createLocalClient } from "@/lib/local-db/client";

export function createPublicClient(): any {
  if (!hasSupabaseEnv()) return createLocalClient({ admin: false });
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}
