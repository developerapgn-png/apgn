import Link from "next/link";
import { MapPinOff } from "lucide-react";
import MapPhotoViewer, { MapCardImage, NoMapImage } from "@/components/site/MapPhotoViewer";
import { nestedSiteMapPath, siteMapPath, type SiteMapItem } from "@/lib/site-map-display";

function MapImage({ item }: { item: SiteMapItem }) {
  if (!item.image_url) return <NoMapImage />;
  return (
    <MapCardImage
      src={item.image_url}
      alt={`${item.heading} area map`}
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
    />
  );
}

function MapHeading({
  heading,
  hover,
  size = "parent",
}: {
  heading: string;
  hover?: boolean;
  size?: "parent" | "nested";
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-2 pb-9 pt-2 sm:px-3 sm:pb-11 sm:pt-2.5">
      <h2
        className={`line-clamp-2 font-semibold leading-snug tracking-tight text-white drop-shadow ${
          size === "nested"
            ? "text-[0.92rem] sm:text-[1.12rem]"
            : "text-[0.72rem] sm:text-[0.9rem]"
        } ${hover ? "transition-colors group-hover:text-gold" : ""}`}
      >
        {heading}
      </h2>
    </div>
  );
}

function CtaButton({ item }: { item: SiteMapItem }) {
  if (!item.cta_text || !item.cta_url) return null;
  if (item.cta_url.startsWith("/")) {
    return (
      <Link href={item.cta_url} className="btn btn-gold w-full">
        {item.cta_text}
      </Link>
    );
  }
  return (
    <a href={item.cta_url} className="btn btn-gold w-full" target="_blank" rel="noopener noreferrer">
      {item.cta_text}
    </a>
  );
}

const cardShell =
  "min-w-0 overflow-hidden rounded-xl border border-line bg-white shadow-[0_10px_28px_rgb(22_22_22_/_0.06)] transition duration-300 hover:border-gold/45 hover:shadow-[0_18px_36px_rgb(22_22_22_/_0.1)]";

export default function SiteMapCard({
  item,
  sectorsHref,
  sectorCount = 0,
  parentSlug,
}: {
  item: SiteMapItem;
  sectorsHref?: string;
  sectorCount?: number;
  parentSlug?: string;
}) {
  const isParent = !item.parent_id;
  const showCta = Boolean(item.cta_text && item.cta_url);
  const href = isParent
    ? sectorsHref || (item.slug ? siteMapPath(item) : null)
    : parentSlug && item.slug
      ? nestedSiteMapPath(parentSlug, item.slug)
      : null;
  const viewLabel = isParent
    ? sectorCount > 0
      ? `View ${sectorCount} ${sectorCount === 1 ? "sector" : "sectors"}`
      : "View sectors"
    : "View details";

  if (isParent) {
    if (!href) return null;
    return (
      <article className={cardShell}>
        <Link href={href} className="group block">
          <div className="relative">
            <MapImage item={item} />
            <MapHeading heading={item.heading} hover />
          </div>
          <div className="px-3 py-2.5 sm:px-4 sm:py-3.5">
            {item.description ? (
              <p className="line-clamp-2 text-sm leading-6 text-muted">{item.description}</p>
            ) : null}
            <span
              className={`inline-flex items-center text-sm font-semibold text-gold-deep ${item.description ? "mt-2.5" : ""}`}
            >
              {viewLabel}
              <span aria-hidden="true" className="ml-1 transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </div>
        </Link>
        {showCta ? (
          <div className="px-3 pb-3 sm:px-4 sm:pb-3.5">
            <CtaButton item={item} />
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <article className={cardShell}>
      <div className="relative">
        {item.image_url ? (
          <MapPhotoViewer src={item.image_url} alt={`${item.heading} area map`} heading={item.heading} variant="card" />
        ) : (
          <NoMapImage />
        )}
        <MapHeading heading={item.heading} size="nested" />
      </div>
      <div className="space-y-2 px-3 py-2.5 sm:px-3.5 sm:py-3">
        {item.description ? <p className="line-clamp-2 text-sm leading-6 text-muted">{item.description}</p> : null}
        {!item.google_map_location?.trim() ? (
          <p className="flex items-start gap-1.5 text-xs font-medium leading-5 text-muted sm:text-[13px]">
            <MapPinOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
            Map location not available
          </p>
        ) : null}
        {href ? (
          <Link href={href} className="inline-flex items-center text-sm font-semibold text-gold-deep hover:text-gold">
            {viewLabel}
            <span aria-hidden="true" className="ml-1">
              →
            </span>
          </Link>
        ) : null}
        {showCta ? <CtaButton item={item} /> : null}
      </div>
    </article>
  );
}
