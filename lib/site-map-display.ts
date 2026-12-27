import { mapsSearchUrl } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";

export type SiteMapItem = {
  id: string;
  parent_id: string | null;
  slug: string;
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

export type SiteMapNode = SiteMapItem & { children: SiteMapItem[] };

export function siteMapPath(item: Pick<SiteMapItem, "slug">) {
  return `/site-maps/${item.slug}`;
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
