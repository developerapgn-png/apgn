import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { MEDIA } from "@/lib/media";
import { getSitePage } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";
import { getPublicSiteMaps, googleMapsOpenUrl } from "@/lib/site-maps";

export async function generateMetadata() {
  const page = await getSitePage("site-maps");
  return pageMetadata({
    title: page.seo_title || "Site Maps | Anupam Properties",
    description: page.seo_description || "Open maps for Greater Noida, Noida and the YEIDA Yamuna Expressway corridor.",
    path: "/site-maps",
    image: page.hero_image_url,
  });
}

export default async function SiteMapsPage() {
  const [page, maps] = await Promise.all([getSitePage("site-maps"), getPublicSiteMaps()]);

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || "Site Maps"}
        title={storedCopy(page.title)}
        description={storedCopy(page.description || "") || undefined}
        image={page.hero_image_url || MEDIA.yeida}
        crumbs={[{ href: "/", label: "Home" }, { label: "Site Maps" }]}
      />
      <section className="container-wide grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:py-16">
        {maps.length ? (
          maps.map((map) => {
            const mapsUrl = googleMapsOpenUrl(map.google_map_location);
            const showCta = Boolean(map.cta_text && map.cta_url);
            return (
              <article key={map.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card">
                <div className="px-4 pt-4">
                  <h2 className="text-lg font-medium leading-6">{map.heading}</h2>
                </div>
                {map.image_url ? (
                  <div className="mt-3 w-full bg-soft">
                    <Image
                      src={map.image_url}
                      alt={`${map.heading} area map`}
                      width={800}
                      height={600}
                      className="h-auto w-full object-contain"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                  {map.description ? <p className="text-sm leading-6 text-muted">{map.description}</p> : null}
                  {mapsUrl || showCta ? (
                    <div className="mt-auto flex flex-col gap-2 pt-4">
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline w-full"
                        >
                          Open in Google Maps
                        </a>
                      ) : null}
                      {showCta ? (
                        map.cta_url!.startsWith("/") ? (
                          <Link href={map.cta_url!} className="btn btn-gold w-full">
                            {map.cta_text}
                          </Link>
                        ) : (
                          <a href={map.cta_url!} className="btn btn-gold w-full" target="_blank" rel="noopener noreferrer">
                            {map.cta_text}
                          </a>
                        )
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })
        ) : (
          <p className="text-sm text-muted sm:col-span-2 lg:col-span-3 xl:col-span-4">
            Site maps will appear here once they are published.
          </p>
        )}
      </section>
    </>
  );
}
