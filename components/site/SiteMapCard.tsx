import Image from "next/image";
import Link from "next/link";
import { googleMapsOpenUrl, siteMapPath, type SiteMapItem } from "@/lib/site-map-display";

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
  const innerHref = sectorsHref || (sectorCount > 0 && isParent ? siteMapPath(item) : null);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card">
      <div className="px-4 pt-4">
        <h2 className="text-lg font-medium leading-6">
          {innerHref ? (
            <Link href={innerHref} className="hover:text-gold">
              {item.heading}
            </Link>
          ) : (
            item.heading
          )}
        </h2>
      </div>
      {item.image_url ? (
        <div className="mt-3 w-full bg-soft">
          {innerHref ? (
            <Link href={innerHref} className="block">
              <Image
                src={item.image_url}
                alt={`${item.heading} area map`}
                width={800}
                height={600}
                className="h-auto w-full object-contain"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              />
            </Link>
          ) : (
            <Image
              src={item.image_url}
              alt={`${item.heading} area map`}
              width={800}
              height={600}
              className="h-auto w-full object-contain"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />
          )}
        </div>
      ) : null}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        {item.description ? <p className="text-sm leading-6 text-muted">{item.description}</p> : null}
        {mapsUrl || showCta || sectorCount > 0 ? (
          <div className="mt-auto flex flex-col gap-2 pt-4">
            {mapsUrl ? (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                Open in Google Maps
              </a>
            ) : null}
            {showCta ? (
              item.cta_url!.startsWith("/") ? (
                <Link href={item.cta_url!} className="btn btn-gold w-full">
                  {item.cta_text}
                </Link>
              ) : (
                <a href={item.cta_url!} className="btn btn-gold w-full" target="_blank" rel="noopener noreferrer">
                  {item.cta_text}
                </a>
              )
            ) : null}
            {sectorCount > 0 && innerHref ? (
              <Link href={innerHref} className="btn btn-outline w-full">
                View {sectorCount} {sectorCount === 1 ? "sector" : "sectors"}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
