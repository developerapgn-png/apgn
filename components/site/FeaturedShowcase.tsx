import EmptyState from "@/components/site/EmptyState";
import MobilePropertyRail from "@/components/site/MobilePropertyRail";
import PropertyCard from "@/components/site/PropertyCard";
import type { PropertyRecord } from "@/lib/types";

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

  return (
    <>
      <MobilePropertyRail>
        {properties.map((property) => (
          <div key={property.id} data-rail-card className="w-[82%] max-w-[20rem] shrink-0 snap-start">
            <PropertyCard property={property} variant="compact" />
          </div>
        ))}
      </MobilePropertyRail>
      <div className="hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} variant="compact" />
        ))}
      </div>
    </>
  );
}
