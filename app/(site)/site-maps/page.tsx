import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { MEDIA } from "@/lib/media";
import { getSitePage } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";
import {
  getPublicSiteMaps,
  googleMapsEmbedFromLocation,
  googleMapsOpenUrl,
} from "@/lib/site-maps";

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
            const embedUrl = googleMapsEmbedFromLocation(map.google_map_location);
            const mapsUrl = googleMapsOpenUrl(map.google_map_location);
            const showCta = Boolean(map.cta_text && map.cta_url);
            return (
              <article key={map.id} className="overflow-hidden rounded-xl border border-line bg-card">
                {map.image_url ? (
                  <div className="relative aspect-[16/8] bg-soft">
                    <Image
                      src={map.image_url}
                      alt={map.heading}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1024px) 100vw, 1100px"
                    />
                  </div>
                ) : null}
                <div className="p-5 md:p-7">
                  <h2 className="text-2xl font-medium">{map.heading}</h2>
                  {map.description ? <p className="mt-2 text-sm leading-7 text-muted">{map.description}</p> : null}
                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm text-gold-deep"
                    >
                      Open {map.heading} in Google Maps
                    </a>
                  ) : null}
                  {embedUrl ? (
                    <iframe
                      title={`${map.heading} map`}
                      src={embedUrl}
                      className="mt-5 h-56 w-full rounded-xl border border-line"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : null}
                  {showCta ? (
                    map.cta_url!.startsWith("/") ? (
                      <Link href={map.cta_url!} className="btn btn-gold mt-5">
                        {map.cta_text}
                      </Link>
                    ) : (
                      <a href={map.cta_url!} className="btn btn-gold mt-5" target="_blank" rel="noopener noreferrer">
                        {map.cta_text}
                      </a>
                    )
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
