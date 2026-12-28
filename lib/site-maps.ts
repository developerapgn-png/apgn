import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { hasServiceRoleEnv, hasSupabaseEnv } from "@/lib/env";
import { slugify } from "@/lib/format";
import {
  googleMapsEmbedFromLocation,
  googleMapsOpenUrl,
  isSafeCtaUrl,
  nestedSiteMapPath,
  siteMapPath,
  type SiteMapItem,
  type SiteMapNode,
} from "@/lib/site-map-display";

export const SITE_MAPS_EXTRAS_KEY = "site_maps_json";

export type { SiteMapItem, SiteMapNode };
export { googleMapsEmbedFromLocation, googleMapsOpenUrl, isSafeCtaUrl, nestedSiteMapPath, siteMapPath };

export const DEFAULT_SITE_MAPS: SiteMapItem[] = [
  {
    id: "default-greater-noida",
    parent_id: null,
    slug: "greater-noida",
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
    parent_id: null,
    slug: "noida",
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
    parent_id: null,
    slug: "yeida-and-yamuna-expressway",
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

function missingNestingColumn(error: { message?: string; code?: string } | null) {
  const message = error?.message || "";
  return (
    error?.code === "PGRST204" ||
    (/(parent_id|slug)/i.test(message) && /schema cache|does not exist|could not find|column/i.test(message))
  );
}

function uniqueSlug(heading: string, id: string, used: Set<string>, preferred?: string | null) {
  const base = slugify(preferred || heading) || `map-${id.slice(0, 8)}`;
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

function asItem(row: Record<string, unknown>, index = 0): SiteMapItem | null {
  const heading = String(row.heading || "").trim();
  if (!heading) return null;
  const parentRaw = row.parent_id == null || row.parent_id === "" ? null : String(row.parent_id);
  return {
    id: String(row.id || `map-${index}`),
    parent_id: parentRaw,
    slug: String(row.slug || ""),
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
      .filter((row): row is SiteMapItem => Boolean(row));
  } catch {
    return [];
  }
}

export function serializeSiteMaps(items: SiteMapItem[]) {
  return JSON.stringify(items);
}

export function normalizeSiteMaps(items: SiteMapItem[]): SiteMapItem[] {
  const used = new Set<string>();
  const withSlugs = items.map((item) => ({
    ...item,
    parent_id: item.parent_id || null,
    slug: uniqueSlug(item.heading, item.id, used, item.slug),
  }));
  const parentIds = new Set(withSlugs.filter((item) => !item.parent_id).map((item) => item.id));
  const hasChildren = new Set(withSlugs.filter((item) => item.parent_id).map((item) => item.parent_id as string));

  const flattened = withSlugs.map((item) => {
    if (!item.parent_id) return item;
    if (item.parent_id === item.id || hasChildren.has(item.id) || !parentIds.has(item.parent_id)) {
      return { ...item, parent_id: null };
    }
    return item;
  });

  const groups = new Map<string, SiteMapItem[]>();
  for (const item of flattened) {
    const key = item.parent_id || "";
    const list = groups.get(key) || [];
    list.push(item);
    groups.set(key, list);
  }

  const ordered: SiteMapItem[] = [];
  const parents = (groups.get("") || []).sort((a, b) => a.sort_order - b.sort_order || a.heading.localeCompare(b.heading));
  parents.forEach((parent, index) => {
    ordered.push({ ...parent, sort_order: index + 1, parent_id: null });
    const children = (groups.get(parent.id) || []).sort((a, b) => a.sort_order - b.sort_order || a.heading.localeCompare(b.heading));
    children.forEach((child, childIndex) => {
      ordered.push({ ...child, parent_id: parent.id, sort_order: childIndex + 1 });
    });
  });
  return ordered;
}

export function nestSiteMaps(items: SiteMapItem[]): SiteMapNode[] {
  const normalized = normalizeSiteMaps(items);
  const childrenByParent = new Map<string, SiteMapItem[]>();
  for (const item of normalized) {
    if (!item.parent_id) continue;
    const list = childrenByParent.get(item.parent_id) || [];
    list.push(item);
    childrenByParent.set(item.parent_id, list);
  }
  return normalized
    .filter((item) => !item.parent_id)
    .map((item) => ({ ...item, children: childrenByParent.get(item.id) || [] }));
}

function mergeHierarchy(tableRows: SiteMapItem[], extras: SiteMapItem[]) {
  if (!extras.length) return tableRows;
  const extraById = new Map(extras.map((item) => [item.id, item]));
  return tableRows.map((row) => {
    const extra = extraById.get(row.id);
    if (!extra) return row;
    return {
      ...row,
      parent_id: row.parent_id || extra.parent_id,
      slug: row.slug || extra.slug,
    };
  });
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

function tablePayload(item: SiteMapItem, withNesting: boolean) {
  const payload: Record<string, unknown> = {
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
  if (withNesting) {
    payload.parent_id = item.parent_id;
    payload.slug = item.slug;
  }
  return payload;
}

export async function listSiteMaps(options: { publishedOnly?: boolean } = {}) {
  const supabase = options.publishedOnly ? createPublicClient() : writer();
  let tableRows: SiteMapItem[] | null = null;
  if (supabase) {
    const query = supabase.from("site_maps").select("*").order("sort_order", { ascending: true });
    const { data, error } = options.publishedOnly ? await query.eq("is_published", true) : await query;
    if (!error) {
      tableRows = ((data || []) as Record<string, unknown>[])
        .map((row, index) => asItem(row, index))
        .filter((row): row is SiteMapItem => Boolean(row));
    } else if (!missingTable(error)) {
      return [] as SiteMapItem[];
    }
  }

  const extras = await readExtrasMaps();
  const rows = tableRows ? mergeHierarchy(tableRows, extras) : extras;
  const normalized = normalizeSiteMaps(rows);
  if (normalized.length) {
    return options.publishedOnly ? normalized.filter((row) => row.is_published) : normalized;
  }
  return options.publishedOnly ? DEFAULT_SITE_MAPS : [];
}

export async function getPublicSiteMapTree() {
  "use cache";
  cacheLife("minutes");
  cacheTag("site-maps");
  cacheTag("pages");
  const rows = await listSiteMaps();
  const source = rows.some((row) => row.heading) ? rows : DEFAULT_SITE_MAPS;
  return nestSiteMaps(source)
    .filter((item) => item.is_published)
    .map((item) => ({
      ...item,
      children: item.children.filter((child) => child.is_published),
    }));
}

export async function getPublicSiteMaps() {
  const tree = await getPublicSiteMapTree();
  return tree.flatMap((item) => [item, ...item.children]);
}

export async function getPublicSiteMapBySlug(slug: string) {
  const tree = await getPublicSiteMapTree();
  return tree.find((item) => item.slug === slug) || null;
}

export async function getPublicNestedSiteMap(parentSlug: string, childSlug: string) {
  const parent = await getPublicSiteMapBySlug(parentSlug);
  if (!parent) return null;
  const child = parent.children.find((item) => item.slug === childSlug);
  if (!child) return null;
  return { parent, child };
}

export async function resolveGoogleMapsLocation(location: string | null | undefined) {
  const value = location?.trim();
  if (!value) return null;
  const shortUrl = value.match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)\/[^\s"'<>]+/i)?.[0];
  if (!shortUrl) return value;
  try {
    const response = await fetch(shortUrl, { method: "GET", redirect: "manual", cache: "force-cache" });
    const next = response.headers.get("location");
    if (next && /^https?:\/\//i.test(next)) return next;
    if (response.url && response.url !== shortUrl) return response.url;
  } catch {
    // Keep the original value if the short link cannot be expanded.
  }
  return value;
}

export async function getSiteMap(id: string) {
  const rows = await listSiteMaps();
  return rows.find((row) => row.id === id) || null;
}

export async function saveSiteMaps(items: SiteMapItem[]) {
  const normalized = normalizeSiteMaps(items);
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

    let withNesting = true;
    const parentsFirst = [
      ...normalized.filter((item) => !item.parent_id),
      ...normalized.filter((item) => item.parent_id),
    ];
    for (const item of parentsFirst) {
      const payload = tablePayload(item, withNesting);
      const isPlaceholder = item.id.startsWith("default-") || item.id.startsWith("map-");
      const result = isPlaceholder
        ? await supabase.from("site_maps").insert(payload)
        : await supabase.from("site_maps").upsert({ id: item.id, ...payload });
      if (result.error && withNesting && missingNestingColumn(result.error)) {
        withNesting = false;
        const fallback = tablePayload(item, false);
        const retry = isPlaceholder
          ? await supabase.from("site_maps").insert(fallback)
          : await supabase.from("site_maps").upsert({ id: item.id, ...fallback });
        if (retry.error) throw new Error(retry.error.message);
        continue;
      }
      if (result.error) throw new Error(result.error.message);
    }
    await writeExtrasMaps(normalized);
    return;
  }

  if (!missingTable(existing.error)) throw new Error(existing.error.message);
  await writeExtrasMaps(normalized);
}

