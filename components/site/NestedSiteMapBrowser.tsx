"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import SiteMapCard from "@/components/site/SiteMapCard";
import {
  EMPTY_MAP_FILTERS,
  filterSiteMaps,
  mapFacets,
  mapFiltersAreActive,
  uniqueMapValues,
  type MapFilterState,
} from "@/lib/site-map-filters";
import type { SiteMapItem } from "@/lib/site-map-display";

const field =
  "h-10 min-w-0 w-full rounded-lg border border-line text-sm text-ink outline-none transition focus:border-gold";
const control = `${field} bg-[#fbfaf7] px-2.5 sm:px-3 lg:w-auto lg:shrink-0`;

export default function NestedSiteMapBrowser({
  maps,
  parentSlug,
}: {
  maps: SiteMapItem[];
  parentSlug: string;
}) {
  const [filters, setFilters] = useState<MapFilterState>(EMPTY_MAP_FILTERS);
  const facets = useMemo(() => maps.map((item) => mapFacets(item.heading)), [maps]);
  const sectors = useMemo(() => uniqueMapValues(facets.map((item) => item.sector)), [facets]);
  const pockets = useMemo(() => {
    const source = filters.sector
      ? maps.filter((item) => mapFacets(item.heading).sector === filters.sector)
      : maps;
    return uniqueMapValues(source.map((item) => mapFacets(item.heading).pocket));
  }, [filters.sector, maps]);
  const visible = useMemo(() => filterSiteMaps(maps, filters), [filters, maps]);
  const active = mapFiltersAreActive(filters);

  function update<Key extends keyof MapFilterState>(key: Key, value: MapFilterState[Key]) {
    setFilters((current) => {
      const next = { ...current, [key]: value };
      if (key === "sector") next.pocket = "";
      return next;
    });
  }

  const filterCount = (sectors.length ? 1 : 0) + (pockets.length ? 1 : 0) + 1;

  return (
    <div className="min-w-0 space-y-4">
      <div className="rounded-xl border border-line bg-white p-2 shadow-[0_10px_24px_rgb(22_22_22_/_0.04)] sm:p-2.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <label className="relative min-w-0 w-full lg:min-w-[12rem] lg:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-deep" />
            <input
              type="search"
              value={filters.q}
              onChange={(event) => update("q", event.target.value)}
              placeholder="Search sector or pocket"
              className={`${field} bg-white pl-10 pr-3 [appearance:textfield] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden lg:w-full`}
              aria-label="Search maps"
            />
          </label>
          <div
            className={`grid min-w-0 gap-2 ${filterCount > 2 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"} lg:flex lg:flex-nowrap lg:items-center`}
          >
            {sectors.length ? (
              <select
                className={control}
                value={filters.sector}
                onChange={(event) => update("sector", event.target.value)}
                aria-label="Filter by sector"
              >
                <option value="">All sectors</option>
                {sectors.map((sector) => (
                  <option key={sector} value={sector}>
                    Sector {sector}
                  </option>
                ))}
              </select>
            ) : null}
            {pockets.length ? (
              <select
                className={control}
                value={filters.pocket}
                onChange={(event) => update("pocket", event.target.value)}
                aria-label="Filter by pocket"
              >
                <option value="">All pockets</option>
                {pockets.map((pocket) => (
                  <option key={pocket} value={pocket}>
                    Pocket {pocket}
                  </option>
                ))}
              </select>
            ) : null}
            <select
              className={control}
              value={filters.layout}
              onChange={(event) => update("layout", event.target.value as MapFilterState["layout"])}
              aria-label="Filter by map image"
            >
              <option value="">All maps</option>
              <option value="image">With layout</option>
              <option value="missing">No image</option>
            </select>
            {active ? (
              <button
                type="button"
                className="inline-flex h-10 min-w-0 items-center justify-center gap-1 rounded-lg px-2.5 text-sm font-medium text-muted transition hover:bg-soft hover:text-ink"
                onClick={() => setFilters(EMPTY_MAP_FILTERS)}
              >
                <X className="h-4 w-4" />
                Clear
              </button>
            ) : null}
            <p className="col-span-2 flex h-10 items-center px-1 text-xs font-medium text-muted sm:col-span-1 lg:shrink-0" aria-live="polite">
              {visible.length} {visible.length === 1 ? "map" : "maps"}
            </p>
          </div>
        </div>
      </div>

      {visible.length ? (
        <div className="grid grid-cols-2 items-start gap-2 min-[420px]:gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visible.map((map) => (
            <SiteMapCard key={map.id} item={map} parentSlug={parentSlug} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-muted">
          {maps.length
            ? "No maps match this search. Clear the filters to see every sector again."
            : "Sector maps for this category will appear here once they are published."}
        </p>
      )}
    </div>
  );
}
