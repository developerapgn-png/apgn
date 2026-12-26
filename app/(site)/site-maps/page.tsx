import PageHero from "@/components/site/PageHero";
import { MEDIA } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries";
import { mapsEmbedUrl, mapsSearchUrl, pageMetadata } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";

export const metadata = pageMetadata({
  title: "Site Maps | Anupam Properties",
  description: "Open maps for Greater Noida, Noida and the YEIDA Yamuna Expressway corridor.",
  path: "/site-maps",
});

export default async function SiteMapsPage() {
  const settings = await getSiteSettings();
  const maps = [
    {
      heading: "Greater Noida",
      query: settings.primary_office_address,
      mapsUrl: isHttpUrl(settings.primary_maps_url) ? settings.primary_maps_url! : mapsSearchUrl(settings.primary_office_address),
      embedUrl: isHttpUrl(settings.primary_maps_embed_url)
        ? settings.primary_maps_embed_url!
        : mapsEmbedUrl(settings.primary_office_address),
    },
    {
      heading: "Noida",
      query: "Noida, Uttar Pradesh",
      mapsUrl: mapsSearchUrl("Noida, Uttar Pradesh"),
      embedUrl: mapsEmbedUrl("Noida, Uttar Pradesh"),
    },
    {
      heading: "YEIDA and Yamuna Expressway",
      query: "Yamuna Expressway, Greater Noida",
      mapsUrl: mapsSearchUrl("Yamuna Expressway, Greater Noida"),
      embedUrl: mapsEmbedUrl("Yamuna Expressway, Greater Noida"),
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Site Maps"
        title="Maps for Greater Noida, Noida and YEIDA"
        description="Open a map to review the office area and the main Noida corridors, then call the team if you want to discuss a listing or site visit."
        image={MEDIA.yeida}
        crumbs={[{ href: "/", label: "Home" }, { label: "Site Maps" }]}
      />
      <section className="container-wide grid gap-8 py-12 md:py-16">
        {maps.map((map) => (
          <article key={map.heading} className="rounded-xl border border-line bg-card p-5 md:p-7">
            <h2 className="text-2xl font-medium">{map.heading}</h2>
            <p className="mt-2 text-sm leading-7 text-muted">{map.query}</p>
            <a
              href={map.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-gold-deep"
            >
              Open {map.heading} map
            </a>
            <iframe
              title={`${map.heading} map`}
              src={map.embedUrl}
              className="mt-5 h-56 w-full rounded-xl border border-line"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </article>
        ))}
      </section>
    </>
  );
}
