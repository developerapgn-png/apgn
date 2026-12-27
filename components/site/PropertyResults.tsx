import Link from "next/link";
import EmptyState from "@/components/site/EmptyState";
import JsonLd from "@/components/site/JsonLd";
import PropertyCard from "@/components/site/PropertyCard";
import SearchForm from "@/components/site/SearchForm";
import { getCategories, getLocations, getMarkets, searchProperties } from "@/lib/queries";
import { itemListJsonLd } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export default async function PropertyResults({
  searchParams,
  lockMarket,
  lockCategory,
  lockLocation,
  action = "/properties",
}: {
  searchParams: PropertySearchParams;
  lockMarket?: string;
  lockCategory?: string;
  lockLocation?: string;
  action?: string;
}) {
  const params = {
    ...searchParams,
    market: lockMarket || searchParams.market,
    category: lockCategory || searchParams.category,
    location: lockLocation || searchParams.location,
  };
  const [markets, categories, locations, results] = await Promise.all([
    getMarkets(),
    getCategories(),
    getLocations(lockMarket || params.market),
    searchProperties(params),
  ]);

  const totalPages = Math.max(1, Math.ceil(results.total / results.pageSize));
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && key !== "page") query.set(key, value);
  });

  return (
    <div className="space-y-8">
      {results.items.length ? (
        <JsonLd
          data={itemListJsonLd(
            "Published property listings",
            results.items.map((property) => ({
              name: property.title,
              path: `/properties/${property.slug}`,
            })),
          )}
        />
      ) : null}
      <SearchForm
        markets={markets}
        categories={categories}
        locations={locations.filter((location) => location.kind !== "state")}
        defaults={params}
        action={action}
        lockMarket={lockMarket}
        lockCategory={lockCategory}
        lockLocation={lockLocation}
      />
      <p className="text-sm text-muted">
        {results.total} {results.total === 1 ? "property" : "properties"} found
      </p>
      {results.items.length ? (
        <div className="grid gap-5">
          {results.items.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching properties"
          description="Published listings will appear here. Try clearing filters or send an enquiry and we will help you shortlist options."
        />
      )}
      {totalPages > 1 ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: totalPages }, (_, index) => {
            const page = index + 1;
            const next = new URLSearchParams(query);
            next.set("page", String(page));
            return (
              <Link
                key={page}
                href={`${action}?${next.toString()}`}
                className={`btn ${page === results.page ? "btn-dark" : "btn-outline"}`}
              >
                {page}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
