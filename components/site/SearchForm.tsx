"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import type { Category, LocationRecord, Market } from "@/lib/types";

export default function SearchForm({
  markets,
  categories,
  locations,
  defaults,
  action = "/properties",
  lockMarket,
  lockCategory,
  lockLocation,
  tone = "light",
}: {
  markets: Market[];
  categories: Category[];
  locations: LocationRecord[];
  defaults?: Record<string, string | undefined>;
  action?: string;
  lockMarket?: string;
  lockCategory?: string;
  lockLocation?: string;
  tone?: "light" | "dark";
}) {
  const [market, setMarket] = useState(lockMarket || defaults?.market || "");
  const [location, setLocation] = useState(lockLocation || defaults?.location || "");
  const dark = tone === "dark";

  const visibleLocations = useMemo(() => {
    return locations.filter((item) => {
      if (item.kind === "state") return false;
      if (!market) return true;
      return item.markets?.slug === market;
    });
  }, [locations, market]);

  const labelClass = dark ? "mb-2 block text-xs font-medium text-silver" : "mb-2 block text-xs font-medium text-muted";
  const fieldClass = dark ? "field field-on-dark" : "field";

  return (
    <form
      action={action}
      method="get"
      className={`grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4 lg:gap-5 lg:p-7 ${
        dark ? "bg-black text-white" : "rounded-xl bg-card text-foreground"
      }`}
      onSubmit={(event) => {
        const form = event.currentTarget;
        const params = new URLSearchParams();
        new FormData(form).forEach((value, key) => {
          const text = String(value).trim();
          if (text) params.set(key, text);
        });
        event.preventDefault();
        window.location.assign(params.size ? `${action}?${params}` : action);
      }}
    >
      <div className={`flex items-center gap-2 sm:col-span-2 lg:col-span-4 ${dark ? "text-gold" : "text-gold-deep"}`}>
        <SlidersHorizontal className="h-4 w-4" />
        <p className="text-sm font-medium">Property discovery</p>
      </div>
      <label className="sm:col-span-2">
        <span className={labelClass}>Search</span>
        <input
          className={fieldClass}
          type="search"
          name="q"
          placeholder="Property name or keyword"
          defaultValue={defaults?.q}
        />
      </label>
      {lockCategory ? (
        <input type="hidden" name="category" value={lockCategory} />
      ) : (
        <label>
          <span className={labelClass}>Category</span>
          <select className={fieldClass} name="category" defaultValue={defaults?.category || ""}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {lockMarket ? (
        <input type="hidden" name="market" value={lockMarket} />
      ) : (
        <label>
          <span className={labelClass}>Market</span>
          <select
            className={fieldClass}
            name="market"
            value={market}
            onChange={(event) => {
              const nextMarket = event.target.value;
              setMarket(nextMarket);
              const stillValid = locations.some(
                (item) => item.slug === location && (!nextMarket || item.markets?.slug === nextMarket),
              );
              if (!stillValid) setLocation("");
            }}
          >
            <option value="">All markets</option>
            {markets.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.short_name}
              </option>
            ))}
          </select>
        </label>
      )}
      {lockLocation ? (
        <input type="hidden" name="location" value={lockLocation} />
      ) : (
        <label>
          <span className={labelClass}>Location</span>
          <select
            className={fieldClass}
            name="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          >
            <option value="">All locations</option>
            {visibleLocations.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        <span className={labelClass}>Min budget</span>
        <input className={fieldClass} type="number" name="minPrice" min="0" defaultValue={defaults?.minPrice} />
      </label>
      <label>
        <span className={labelClass}>Max budget</span>
        <input className={fieldClass} type="number" name="maxPrice" min="0" defaultValue={defaults?.maxPrice} />
      </label>
      <label>
        <span className={labelClass}>Min area</span>
        <input className={fieldClass} type="number" name="minArea" min="0" defaultValue={defaults?.minArea} />
      </label>
      <label>
        <span className={labelClass}>Max area</span>
        <input className={fieldClass} type="number" name="maxArea" min="0" defaultValue={defaults?.maxArea} />
      </label>
      <label>
        <span className={labelClass}>Status</span>
        <select className={fieldClass} name="status" defaultValue={defaults?.status || ""}>
          <option value="">Any status</option>
          <option value="available">Available</option>
          <option value="upcoming">Upcoming</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
      </label>
      <label>
        <span className={labelClass}>Sort</span>
        <select className={fieldClass} name="sort" defaultValue={defaults?.sort || ""}>
          <option value="">Featured / newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="area_desc">Area: high to low</option>
        </select>
      </label>
      <div className="flex items-end sm:col-span-2">
        <button type="submit" className="btn btn-gold w-full">
          <Search className="h-4 w-4" />
          Search properties
        </button>
      </div>
    </form>
  );
}
