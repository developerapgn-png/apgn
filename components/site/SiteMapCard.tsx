import Image from "next/image";
import Link from "next/link";
import { googleMapsOpenUrl, siteMapPath, type SiteMapItem } from "@/lib/site-map-display";

function MapImage({ item }: { item: SiteMapItem }) {
  if (!item.image_url) return null;
  return (
    <div className="mt-3 w-full bg-soft">
      <Image
        src={item.image_url}
        alt={`${item.heading} area map`}
        width={800}
        height={600}
        className="h-auto w-full object-contain"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
      />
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

export default function SiteMapCard({
  item,
  sectorsHref,
  sectorCount = 0,
}: {
  item: SiteMapItem;
  sectorsHref?: string;
  sectorCount?: number;
}) {
  const isParent = !item.parent_id;
  const mapsUrl = isParent ? null : googleMapsOpenUrl(item.google_map_location);
  const showCta = Boolean(item.cta_text && item.cta_url);
  const innerHref = sectorsHref || (isParent && item.slug ? siteMapPath(item) : null);
  const viewLabel =
    sectorCount > 0 ? `View ${sectorCount} ${sectorCount === 1 ? "sector" : "sectors"}` : "View sectors";

  if (innerHref) {
    return (
      <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card">
        <Link href={innerHref} className="group flex flex-1 flex-col">
          <div className="px-4 pt-4">
            <h2 className="text-lg font-medium leading-6 group-hover:text-gold">{item.heading}</h2>
          </div>
          <MapImage item={item} />
          <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
            {item.description ? <p className="text-sm leading-6 text-muted">{item.description}</p> : null}
            <span className="btn btn-outline mt-4 w-full">{viewLabel}</span>
          </div>
        </Link>
        {showCta ? (
          <div className="px-4 pb-4">
            <CtaButton item={item} />
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card">
      <div className="px-4 pt-4">
        <h2 className="text-lg font-medium leading-6">{item.heading}</h2>
      </div>
      <MapImage item={item} />
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        {item.description ? <p className="text-sm leading-6 text-muted">{item.description}</p> : null}
        {mapsUrl || showCta ? (
          <div className="mt-auto flex flex-col gap-2 pt-4">
            {mapsUrl ? (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                Open in Google Maps
              </a>
            ) : null}
            <CtaButton item={item} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
