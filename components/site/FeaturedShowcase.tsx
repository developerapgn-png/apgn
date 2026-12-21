import EmptyState from "@/components/site/EmptyState";
import MobilePropertyRail from "@/components/site/MobilePropertyRail";
import PropertyCard from "@/components/site/PropertyCard";
import type { PropertyRecord } from "@/lib/types";

const LEAD_COUNT = 4;

export default function FeaturedShowcase({
  properties,
  emptyTitle,
  emptyDescription,
}: {
  properties: PropertyRecord[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!properties.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} actionHref="/properties" actionLabel="Open property search" />;
  }

  const lead = properties.slice(0, LEAD_COUNT);
  const extra = properties.slice(LEAD_COUNT);
  const [feature, ...rest] = lead;

  return (
    <>
      <MobilePropertyRail>
        {properties.map((property) => (
          <div key={property.id} data-rail-card className="w-[82%] max-w-[20rem] shrink-0 snap-start">
            <PropertyCard property={property} variant="compact" />
          </div>
        ))}
      </MobilePropertyRail>
      <div className="hidden lg:block">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch xl:grid-cols-12">
          <div className="min-h-0 xl:col-span-7">
            <PropertyCard property={feature} variant="feature" />
          </div>
          <div className="grid gap-5 lg:auto-rows-fr xl:col-span-5">
            {rest.length ? (
              rest.map((property) => <PropertyCard key={property.id} property={property} variant="row" />)
            ) : (
              <div className="flex h-full items-end bg-black p-6 text-white">
                <p className="text-sm leading-6 text-silver">
                  Additional featured listings will appear here as they are published.
                </p>
              </div>
            )}
          </div>
        </div>
        {extra.length ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {extra.map((property) => (
              <PropertyCard key={property.id} property={property} variant="compact" />
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
