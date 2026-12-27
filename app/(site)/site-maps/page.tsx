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
      <section className="container-wide grid gap-8 py-12 md:py-16">
        {maps.length ? (
          maps.map((map) => {
            const mapsUrl = googleMapsOpenUrl(map.google_map_location);
            const showCta = Boolean(map.cta_text && map.cta_url);
            return (
              <article key={map.id} className="overflow-hidden rounded-xl border border-line bg-card">
                <div className="px-5 pt-5 md:px-7 md:pt-7">
                  <h2 className="text-2xl font-medium">{map.heading}</h2>
                </div>
                {map.image_url ? (
                  <div className="mt-4 w-full bg-soft">
                    <Image
                      src={map.image_url}
                      alt={`${map.heading} area map`}
                      width={1600}
                      height={1000}
                      className="h-auto w-full object-contain"
                      sizes="100vw"
                    />
                  </div>
                ) : null}
                <div className="px-5 pb-5 pt-4 md:px-7 md:pb-7">
                  {map.description ? <p className="text-sm leading-7 text-muted">{map.description}</p> : null}
                  {mapsUrl || showCta ? (
                    <div className="mt-5 flex flex-wrap gap-3">
                      {mapsUrl ? (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline"
                        >
                          Open in Google Maps
                        </a>
                      ) : null}
                      {showCta ? (
                        map.cta_url!.startsWith("/") ? (
                          <Link href={map.cta_url!} className="btn btn-gold">
                            {map.cta_text}
                          </Link>
                        ) : (
                          <a href={map.cta_url!} className="btn btn-gold" target="_blank" rel="noopener noreferrer">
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
          <p className="text-sm text-muted">Site maps will appear here once they are published.</p>
        )}
      </section>
    </>
  );
}
