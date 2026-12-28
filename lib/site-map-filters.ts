import type { SiteMapItem } from "@/lib/site-map-display";

export type MapFacets = {
  sector: string | null;
  pocket: string | null;
};

export type MapFilterState = {
  q: string;
  sector: string;
  pocket: string;
  layout: "" | "image" | "missing";
};

export const EMPTY_MAP_FILTERS: MapFilterState = {
  q: "",
  sector: "",
  pocket: "",
  layout: "",
};

export function mapFacets(heading: string): MapFacets {
  const text = heading.replace(/\s+/g, " ").trim();
  const sector = text.match(/\b(?:sector|sec)[\s.-]*([0-9]+[a-z]?)\b/i)?.[1]?.toUpperCase() ?? null;
  const pocket =
    text
      .match(/\b(?:pocket|pkt|part)[\s.-]*([0-9]+[a-z]*(?:\s*[&+/]\s*[0-9]*[a-z]*)?)\b/i)?.[1]
      ?.replace(/\s+/g, "")
      .toUpperCase() ?? null;
  return { sector, pocket };
}

export function uniqueMapValues(values: Array<string | null>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
  );
}

export function filterSiteMaps(maps: SiteMapItem[], filters: MapFilterState) {
  const query = filters.q.trim().toLowerCase();
  return maps.filter((item) => {
    const facets = mapFacets(item.heading);
    if (query) {
      const haystack = `${item.heading} ${item.description || ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.sector && facets.sector !== filters.sector) return false;
    if (filters.pocket && facets.pocket !== filters.pocket) return false;
    if (filters.layout === "image" && !item.image_url) return false;
    if (filters.layout === "missing" && item.image_url) return false;
    return true;
  });
}

export function mapFiltersAreActive(filters: MapFilterState) {
  return Boolean(filters.q.trim() || filters.sector || filters.pocket || filters.layout);
}
