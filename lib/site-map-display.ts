import { mapsEmbedUrl, mapsSearchUrl } from "@/lib/seo";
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

export function nestedSiteMapPath(parentSlug: string, childSlug: string) {
  return `/site-maps/${parentSlug}/${childSlug}`;
}

function isGoogleMapsHost(hostname: string) {
  const host = hostname.toLowerCase();
  return (
    host === "maps.google.com" ||
    host === "google.com" ||
    host.endsWith(".google.com") ||
    host === "goo.gl" ||
    host.endsWith(".goo.gl") ||
    host === "maps.app.goo.gl"
  );
}

function safeMapsEmbedSrc(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!isGoogleMapsHost(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function googleMapsEmbedFromLocation(location: string | null | undefined, zoom = 15) {
  const value = location?.trim();
  if (!value) return null;

  const iframeSrc = value.match(/\bsrc=["']([^"']+)["']/i)?.[1]?.trim();
  if (iframeSrc) {
    const safe = safeMapsEmbedSrc(iframeSrc);
    if (safe) return safe;
  }

  if (/\/maps\/embed/i.test(value) || /[?&]output=embed\b/i.test(value)) {
    const url = value.match(/https?:\/\/[^\s"'<>]+/i)?.[0];
    const safe = url ? safeMapsEmbedSrc(url) : null;
    if (safe) return safe;
  }

  try {
    const url = new URL(value);
    if (isGoogleMapsHost(url.hostname)) {
      const query =
        url.searchParams.get("q") ||
        url.searchParams.get("query") ||
        url.searchParams.get("destination");
      const at = value.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      const zoomMatch = value.match(/@-?\d+\.\d+,-?\d+\.\d+,(\d+(?:\.\d+)?)z/);
      const nextZoom = zoomMatch ? Math.min(18, Math.max(8, Math.round(Number(zoomMatch[1])))) : zoom;
      if (at) return mapsEmbedUrl(`${at[1]},${at[2]}`, nextZoom);
      if (query) return mapsEmbedUrl(query, nextZoom);
      const place = url.pathname.match(/\/place\/([^/]+)/)?.[1];
      if (place) return mapsEmbedUrl(decodeURIComponent(place.replace(/\+/g, " ")), nextZoom);
      if (url.pathname.includes("/maps/embed")) return safeMapsEmbedSrc(value);
      return mapsEmbedUrl(value, nextZoom);
    }
  } catch {
    // Treat plain text as a place name.
  }

  return mapsEmbedUrl(value, zoom);
}

export function googleMapsOpenUrl(location: string | null | undefined) {
  const value = location?.trim();
  if (!value) return null;
  if (isHttpUrl(value)) return value;
  const iframeSrc = value.match(/\bsrc=["']([^"']+)["']/i)?.[1]?.trim();
  if (iframeSrc && isHttpUrl(iframeSrc)) return iframeSrc;
  return mapsSearchUrl(value);
}

export function isSafeCtaUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return isHttpUrl(value);
}
