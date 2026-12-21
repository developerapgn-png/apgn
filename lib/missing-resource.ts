import { CATEGORY_SLUGS } from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";

async function publishedSlugExists(table: "properties" | "projects" | "blogs", slug: string) {
  const supabase = createPublicClient();
  if (!supabase) return false;
  const { data } = await supabase
    .from(table)
    .select("id")
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();
  return Boolean(data);
}

export async function isMissingPublicResource(pathname: string) {
  const property = pathname.match(/^\/properties\/([^/]+)$/);
  if (property) return !(await publishedSlugExists("properties", property[1]));

  const project = pathname.match(/^\/projects\/([^/]+)$/);
  if (project) return !(await publishedSlugExists("projects", project[1]));

  const blog = pathname.match(/^\/blog\/([^/]+)$/);
  if (blog) return !(await publishedSlugExists("blogs", blog[1]));

  const yeida = pathname.match(/^\/yeida\/([^/]+)$/);
  if (!yeida) return false;
  const slug = yeida[1];
  const supabase = createPublicClient();
  if (!supabase) return !(CATEGORY_SLUGS as readonly string[]).includes(slug);
  const { data: category } = await supabase.from("property_categories").select("id").eq("slug", slug).maybeSingle();
  if (category) return false;
  const { data: market } = await supabase.from("markets").select("id").eq("slug", "yeida").maybeSingle();
  if (!market) return true;
  const { data } = await supabase
    .from("locations")
    .select("id")
    .eq("market_id", market.id)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return !data;
}
