import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, Camera, MapPin, Maximize2 } from "lucide-react";
import CompareButton from "@/components/site/CompareButton";
import { coverImage } from "@/lib/queries";
import { formatArea, formatPrice, statusLabel } from "@/lib/format";
import { optimizedImageUrl } from "@/lib/image-url";
import type { PropertyRecord } from "@/lib/types";

function bathroomsFromSpecs(property: PropertyRecord) {
  const value = property.specs?.bathrooms ?? property.specs?.Bathrooms;
  return value === null || value === undefined || value === "" ? null : String(value);
}

export default function PropertyCard({
  property,
  variant = "list",
}: {
  property: PropertyRecord;
  variant?: "list" | "feature" | "compact" | "row";
}) {
  const image = coverImage(property);
  const area = formatArea(property.area_value, property.area_unit);
  const bathrooms = bathroomsFromSpecs(property);
  const galleryCount = property.property_images?.length || 0;
  const href = `/properties/${property.slug}`;

  if (variant === "feature") {
    return (
      <article className="group relative h-full min-h-[420px] overflow-hidden rounded-xl bg-black text-white md:min-h-[560px]">
        {image ? (
          <Image
            src={optimizedImageUrl(image.url, 1600)}
            alt={image.alt || property.title}
            fill
            className="image-zoom object-cover"
            sizes="(max-width: 1024px) 100vw, 70vw"
          />
        ) : (
          <div className="absolute inset-0 bg-black-raised" />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,rgb(22_22_22_/_0.7)_100%)]" />
        <div className="relative flex h-full min-h-[420px] flex-col justify-end p-5 sm:p-6 md:min-h-[560px] md:p-10">
          <p className="text-sm text-gold">
            {property.property_categories?.name || "Property"} · {property.markets?.short_name}
          </p>
          <h2 className="headline mt-3 max-w-2xl">
            <Link href={href}>{property.title}</Link>
          </h2>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#e6e0d4]">
            <MapPin className="h-4 w-4 text-gold" />
            {property.locations?.name || "Location on request"}
          </p>
          <p className="mt-4 text-2xl font-medium text-gold">
            {formatPrice(property.price, property.price_on_request, property.price_visible)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href} className="btn btn-gold">
              View property
            </Link>
            <Link href={`${href}#enquire`} className="btn btn-ghost">
              Enquire
            </Link>
            <CompareButton slug={property.slug} title={property.title} className="btn btn-ghost" />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card text-foreground">
        <Link href={href} className="image-reveal relative block aspect-[4/3] bg-soft">
          {image ? (
            <Image
              src={optimizedImageUrl(image.url, 900)}
              alt={image.alt || property.title}
              fill
              className="image-zoom object-cover"
              sizes="(max-width: 1024px) 82vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              Photograph coming soon
            </div>
          )}
          {galleryCount > 1 ? (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-xs text-white">
              <Camera className="h-3.5 w-3.5" />
              {galleryCount}
            </span>
          ) : null}
        </Link>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs font-medium text-gold-deep">
            {property.property_categories?.name || "Property"} · {statusLabel(property.property_status)}
          </p>
          <h2 className="mt-2 min-h-12 text-lg font-medium leading-6 text-foreground">
            <Link href={href} className="line-clamp-2 text-foreground">
              {property.title}
            </Link>
          </h2>
          <p className="mt-2 inline-flex min-w-0 items-center gap-2 text-sm text-muted">
            <MapPin className="h-4 w-4 shrink-0 text-gold-deep" />
            <span className="truncate">{property.locations?.name || "Location on request"}</span>
          </p>
          <p className="mt-3 text-lg font-medium text-gold-deep">
            {formatPrice(property.price, property.price_on_request, property.price_visible)}
          </p>
          <div className="property-card-actions mt-auto grid grid-cols-3 gap-2 pt-4">
            <Link href={href} className="btn btn-gold">
              Details
            </Link>
            <Link href={`${href}#enquire`} className="btn btn-outline text-foreground">
              Enquire
            </Link>
            <CompareButton slug={property.slug} title={property.title} compact />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "row") {
    return (
      <article className="group grid h-full min-h-[168px] overflow-hidden rounded-xl bg-card text-foreground md:grid-cols-[minmax(148px,36%)_1fr]">
        <Link href={href} className="image-reveal relative block min-h-[168px] bg-soft">
          {image ? (
            <Image
              src={optimizedImageUrl(image.url, 800)}
              alt={image.alt || property.title}
              fill
              className="image-zoom object-cover"
              sizes="(max-width: 1024px) 40vw, 18vw"
            />
          ) : (
            <div className="flex h-full min-h-[168px] items-center justify-center text-sm text-muted">
              Photograph coming soon
            </div>
          )}
          {galleryCount > 1 ? (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-xs text-white">
              <Camera className="h-3.5 w-3.5" />
              {galleryCount}
            </span>
          ) : null}
        </Link>
        <div className="flex min-w-0 flex-col gap-1.5 p-4">
          <p className="truncate text-xs font-medium text-gold-deep">
            {property.property_categories?.name || "Property"} · {statusLabel(property.property_status)}
          </p>
          <h2 className="line-clamp-2 text-base font-medium leading-6 text-foreground xl:text-lg">
            <Link href={href} className="text-foreground">
              {property.title}
            </Link>
          </h2>
          <p className="inline-flex min-w-0 items-center gap-2 text-sm text-muted">
            <MapPin className="h-4 w-4 shrink-0 text-gold-deep" />
            <span className="truncate">{property.locations?.name || "Location on request"}</span>
          </p>
          <p className="text-base font-medium text-gold-deep xl:text-lg">
            {formatPrice(property.price, property.price_on_request, property.price_visible)}
          </p>
          <div className="property-row-actions mt-auto flex flex-wrap gap-2 pt-1">
            <Link href={href} className="btn btn-gold">
              View details
            </Link>
            <Link href={`${href}#enquire`} className="btn btn-outline text-foreground">
              Enquire
            </Link>
            <CompareButton slug={property.slug} title={property.title} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group overflow-hidden rounded-xl bg-card text-foreground md:grid md:grid-cols-[minmax(200px,38%)_1fr]">
      <Link href={href} className="image-reveal relative block min-h-[220px] bg-soft">
        {image ? (
          <Image
            src={optimizedImageUrl(image.url, 1000)}
            alt={image.alt || property.title}
            fill
            className="image-zoom object-cover"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        ) : (
          <div className="flex h-full min-h-[220px] items-center justify-center text-sm text-muted">
            Photograph coming soon
          </div>
        )}
        {galleryCount > 1 ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-xs text-white">
            <Camera className="h-3.5 w-3.5" />
            {galleryCount}
          </span>
        ) : null}
      </Link>
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5 md:p-6">
        <p className="text-xs font-medium text-gold-deep">
          {property.property_categories?.name || "Property"} · {statusLabel(property.property_status)}
        </p>
        <h2 className="text-xl font-medium text-foreground sm:text-2xl">
          <Link href={href} className="text-foreground">
            {property.title}
          </Link>
        </h2>
        <p className="inline-flex items-center gap-2 text-sm text-muted">
          <MapPin className="h-4 w-4 text-gold-deep" />
          {property.locations?.name || "Location on request"}
        </p>
        <p className="text-xl font-medium text-gold-deep">
          {formatPrice(property.price, property.price_on_request, property.price_visible)}
        </p>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          {area ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4" />
              {area}
            </span>
          ) : null}
          {property.bedrooms ? (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4" />
              {property.bedrooms} bed
            </span>
          ) : null}
          {bathrooms ? (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4" />
              {bathrooms} bath
            </span>
          ) : null}
        </div>
        {property.short_description ? (
          <p className="text-sm leading-6 text-muted">{property.short_description}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <Link href={href} className="btn btn-gold">
            View details
          </Link>
          <Link href={`${href}#enquire`} className="btn btn-outline text-foreground">
            Enquire
          </Link>
          <CompareButton slug={property.slug} title={property.title} />
        </div>
      </div>
    </article>
  );
}
