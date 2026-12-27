import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";
import { mapsEmbedUrl, mapsSearchUrl } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";

export const SITE_MAPS_EXTRAS_KEY = "site_maps_json";

export type SiteMapItem = {
  id: string;
  heading: string;
  description: string;
  image_url: string | null;
  image_public_id: string | null;
  google_map_location: string | null;
  cta_text: string | null;
  cta_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export const DEFAULT_SITE_MAPS: SiteMapItem[] = [
  {
    id: "default-greater-noida",
    heading: "Greater Noida",
    description: "Open the Greater Noida office area map, then call the team if you want to discuss a listing or site visit.",
    image_url: null,
    image_public_id: null,
    google_map_location: "Greater Noida, Uttar Pradesh",
    cta_text: null,
    cta_url: null,
    sort_order: 1,
    is_published: true,
  },
  {
    id: "default-noida",
    heading: "Noida",
    description: "Review the Noida corridor before you plan a visit or compare nearby listings.",
    image_url: null,
    image_public_id: null,
    google_map_location: "Noida, Uttar Pradesh",
    cta_text: null,
    cta_url: null,
    sort_order: 2,
    is_published: true,
  },
  {
    id: "default-yeida",
    heading: "YEIDA and Yamuna Expressway",
    description: "See the YEIDA and Yamuna Expressway stretch that buyers usually ask about around Jewar.",
    image_url: null,
    image_public_id: null,
    google_map_location: "Yamuna Expressway, Greater Noida",
    cta_text: null,
    cta_url: null,
    sort_order: 3,
    is_published: true,
  },
];

function missingTable(error: { message?: string; code?: string } | null) {
  const message = error?.message || "";
  return (
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    (/site_maps/i.test(message) && /does not exist|schema cache|could not find/i.test(message))
  );
}

function asItem(row: Record<string, unknown>, index = 0): SiteMapItem | null {
  const heading = String(row.heading || "").trim();
  if (!heading) return null;
  return {
    id: String(row.id || `map-${index}`),
    heading,
    description: String(row.description || ""),
    image_url: row.image_url ? String(row.image_url) : null,
    image_public_id: row.image_public_id ? String(row.image_public_id) : null,
    google_map_location: row.google_map_location ? String(row.google_map_location) : null,
    cta_text: row.cta_text ? String(row.cta_text) : null,
    cta_url: row.cta_url ? String(row.cta_url) : null,
    sort_order: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : index + 1,
    is_published: row.is_published !== false,
  };
}

export function parseSiteMapsJson(value: string | null | undefined): SiteMapItem[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((row, index) => asItem((row || {}) as Record<string, unknown>, index))
      .filter((row): row is SiteMapItem => Boolean(row))
      .sort((a, b) => a.sort_order - b.sort_order);
  } catch {
    return [];
  }
}

export function serializeSiteMaps(items: SiteMapItem[]) {
  return JSON.stringify(items);
}

function writer() {
  if (!hasSupabaseEnv() || hasServiceRoleEnv()) return createAdminClient();
  return createPublicClient();
}

async function readExtrasMaps() {
  const supabase = writer();
  if (!supabase) return [] as SiteMapItem[];
  const { data } = await supabase.from("site_pages").select("extras").eq("slug", "site-maps").maybeSingle();
  const extras = data?.extras && typeof data.extras === "object" ? (data.extras as Record<string, string>) : {};
  return parseSiteMapsJson(extras[SITE_MAPS_EXTRAS_KEY]);
}

async function writeExtrasMaps(items: SiteMapItem[]) {
  const supabase = writer();
  if (!supabase) throw new Error("Unable to save site maps right now.");
  const { data } = await supabase.from("site_pages").select("*").eq("slug", "site-maps").maybeSingle();
  const extras = {
    ...((data?.extras && typeof data.extras === "object" ? data.extras : {}) as Record<string, string>),
    [SITE_MAPS_EXTRAS_KEY]: serializeSiteMaps(items),
  };
  if (data?.id) {
    const { error } = await supabase.from("site_pages").update({ extras }).eq("slug", "site-maps");
    if (error) throw new Error(error.message);
    return;
  }
  const { error } = await supabase.from("site_pages").insert({
    id: "site-maps",
    slug: "site-maps",
    path: "/site-maps",
    name: "Site Maps",
    nav_label: "Site Maps",
    show_in_nav: false,
    nav_order: 11,
    eyebrow: "Site Maps",
    title: "Maps for Greater Noida, Noida and YEIDA",
    extras,
  });
  if (error) throw new Error(error.message);
}

export async function listSiteMaps(options: { publishedOnly?: boolean } = {}) {
  const supabase = options.publishedOnly ? createPublicClient() : writer();
  if (supabase) {
    const query = supabase.from("site_maps").select("*").order("sort_order", { ascending: true });
    const { data, error } = options.publishedOnly ? await query.eq("is_published", true) : await query;
    if (!error) {
      const rows = ((data || []) as Record<string, unknown>[])
        .map((row, index) => asItem(row, index))
        .filter((row): row is SiteMapItem => Boolean(row));
      if (rows.length || !missingTable(error)) {
        return options.publishedOnly ? rows.filter((row) => row.is_published) : rows;
      }
    } else if (!missingTable(error)) {
      return [] as SiteMapItem[];
    }
  }

  const extras = await readExtrasMaps();
  if (extras.length) {
    return options.publishedOnly ? extras.filter((row) => row.is_published) : extras;
  }
  return options.publishedOnly ? DEFAULT_SITE_MAPS : [];
}

export async function getPublicSiteMaps() {
  "use cache";
  cacheLife("minutes");
  cacheTag("site-maps");
  cacheTag("pages");
  const rows = await listSiteMaps({ publishedOnly: true });
  return rows.length ? rows : DEFAULT_SITE_MAPS;
}

export async function getSiteMap(id: string) {
  const rows = await listSiteMaps();
  return rows.find((row) => row.id === id) || null;
}

export async function saveSiteMaps(items: SiteMapItem[]) {
  const normalized = items
    .map((item, index) => ({ ...item, sort_order: index + 1 }))
    .sort((a, b) => a.sort_order - b.sort_order);
  const supabase = writer();
  if (!supabase) throw new Error("Unable to save site maps right now.");

  const existing = await supabase.from("site_maps").select("id");
  if (!existing.error) {
    const keep = new Set(normalized.map((item) => item.id));
    const remove = ((existing.data || []) as { id: string }[]).map((row) => row.id).filter((id) => !keep.has(id));
    if (remove.length) {
      const { error } = await supabase.from("site_maps").delete().in("id", remove);
      if (error) throw new Error(error.message);
    }
    for (const item of normalized) {
      const payload = {
        heading: item.heading,
        description: item.description || null,
        image_url: item.image_url,
        image_public_id: item.image_public_id,
        google_map_location: item.google_map_location,
        cta_text: item.cta_text,
        cta_url: item.cta_url,
        sort_order: item.sort_order,
        is_published: item.is_published,
      };
      if (item.id.startsWith("default-") || item.id.startsWith("map-")) {
        const { error } = await supabase.from("site_maps").insert(payload);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("site_maps").upsert({ id: item.id, ...payload });
        if (error) throw new Error(error.message);
      }
    }
    return;
  }

  if (!missingTable(existing.error)) throw new Error(existing.error.message);
  await writeExtrasMaps(normalized);
}

export function googleMapsEmbedFromLocation(location: string | null | undefined) {
  const value = location?.trim();
  if (!value) return null;
  if (/\/maps\/embed/i.test(value) || /output=embed/i.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.hostname.includes("google.") || url.hostname.includes("maps.app.goo.gl")) {
      const query = url.searchParams.get("q") || url.searchParams.get("query") || url.searchParams.get("destination");
      return mapsEmbedUrl(query || value);
    }
  } catch {
    // Treat plain text as a place name.
  }
  return mapsEmbedUrl(value);
}

export function googleMapsOpenUrl(location: string | null | undefined) {
  const value = location?.trim();
  if (!value) return null;
  if (isHttpUrl(value)) return value;
  return mapsSearchUrl(value);
}

export function isSafeCtaUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return isHttpUrl(value);
}
