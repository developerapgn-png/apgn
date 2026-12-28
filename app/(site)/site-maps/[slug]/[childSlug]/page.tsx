import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin, MapPinOff } from "lucide-react";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import GoogleMapEmbed from "@/components/site/GoogleMapEmbed";
import JsonLd from "@/components/site/JsonLd";
import MapPhotoViewer, { NoMapImage } from "@/components/site/MapPhotoViewer";
import SiteMapCard from "@/components/site/SiteMapCard";
import {
  googleMapsEmbedFromLocation,
  googleMapsOpenUrl,
  nestedSiteMapPath,
  siteMapPath,
} from "@/lib/site-map-display";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getPublicNestedSiteMap, resolveGoogleMapsLocation } from "@/lib/site-maps";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; childSlug: string }>;
}) {
  const { slug, childSlug } = await params;
  const found = await getPublicNestedSiteMap(slug, childSlug);
  if (!found) notFound();
  const { parent, child } = found;
  return pageMetadata({
    title: `${child.heading} Map | Anupam Properties`,
    description:
      child.description ||
      `Open the ${child.heading} layout map under ${parent.heading}, then call Anupam Properties if you want to discuss a site visit.`,
    path: nestedSiteMapPath(parent.slug, child.slug),
    image: child.image_url,
  });
}

export default function NestedSiteMapDetailPage({
  params,
}: {
  params: Promise<{ slug: string; childSlug: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading map...</div>}>
      <NestedSiteMapDetail params={params} />
    </Suspense>
  );
}

async function NestedSiteMapDetail({
  params,
}: {
  params: Promise<{ slug: string; childSlug: string }>;
}) {
  const { slug, childSlug } = await params;
  const found = await getPublicNestedSiteMap(slug, childSlug);
  if (!found) notFound();
  const { parent, child } = found;
  const path = nestedSiteMapPath(parent.slug, child.slug);
  const parentPath = siteMapPath(parent);
  const resolvedLocation = await resolveGoogleMapsLocation(child.google_map_location);
  const embedSrc = googleMapsEmbedFromLocation(resolvedLocation);
  const mapsUrl = googleMapsOpenUrl(resolvedLocation) || googleMapsOpenUrl(child.google_map_location);
  const showCta = Boolean(child.cta_text && child.cta_url);
  const related = parent.children.filter((item) => item.id !== child.id).slice(0, 4);
  const about =
    child.description ||
    `Open the ${child.heading} layout under ${parent.heading}. Use the map to review the pocket before you plan a visit with the Anupam Properties team.`;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Site Maps", path: "/site-maps" },
          { name: parent.heading, path: parentPath },
          { name: child.heading, path },
        ])}
      />
      <div className="bg-black text-white">
        <div className="container-wide py-5 sm:py-8">
          <Breadcrumbs
            tone="dark"
            items={[
              { href: "/", label: "Home" },
              { href: "/site-maps", label: "Site Maps" },
              { href: parentPath, label: parent.heading },
              { label: child.heading },
            ]}
          />
        </div>
      </div>

      <div className="container-wide min-w-0 overflow-x-hidden py-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="break-words px-1 text-center text-xl font-semibold leading-snug tracking-tight sm:text-[2.15rem] md:text-[2.45rem]">
          {child.heading}
        </h1>

        <div className="mt-8">
          {child.image_url ? (
            <MapPhotoViewer
              src={child.image_url}
              alt={`${child.heading} layout map`}
              heading={child.heading}
              variant="banner"
              framed
            />
          ) : (
            <div className="overflow-hidden rounded-xl border-[3px] border-gold">
              <NoMapImage />
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <Link href={parentPath} className="btn btn-dark min-h-11 w-full px-4 text-sm sm:w-auto">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          {!embedSrc && mapsUrl ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline min-h-11 w-full px-4 text-sm sm:w-auto"
            >
              <ExternalLink className="h-4 w-4" />
              Open in Google Maps
            </a>
          ) : null}
        </div>

        <div className="mt-8 border-t border-line pt-6 sm:mt-10 sm:pt-8">
          <h2 className="break-words text-lg font-semibold tracking-tight sm:text-2xl">
            About {child.heading}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted sm:text-base">{about}</p>
        </div>

        <div className="mt-8 sm:mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight sm:text-2xl">
                {embedSrc ? (
                  <MapPin className="h-5 w-5 shrink-0 text-gold-deep" />
                ) : (
                  <MapPinOff className="h-5 w-5 shrink-0 text-gold-deep" />
                )}
                Sector Location
              </h2>
              {embedSrc ? (
                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">
                  See the live location and nearby roads for {child.heading} on Google Maps.
                </p>
              ) : null}
            </div>
            {embedSrc && mapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline min-h-10 w-full px-3 text-sm sm:w-auto"
              >
                <ExternalLink className="h-4 w-4" />
                Open in Google Maps
              </a>
            ) : null}
          </div>
          {embedSrc ? (
            <div className="mt-5 overflow-hidden rounded-xl">
              <GoogleMapEmbed src={embedSrc} title={`${child.heading} location map`} />
            </div>
          ) : (
            <div className="mt-5 flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-[#f6f3ec] px-4 py-10 text-center sm:min-h-56">
              <MapPinOff className="h-7 w-7 text-gold/80" />
              <p className="text-sm font-semibold text-ink sm:text-base">Map location not available</p>
              <p className="max-w-md text-sm leading-6 text-muted">
                A Google Maps pin has not been added for {child.heading} yet.
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 rounded-xl bg-black px-4 py-8 text-center text-white sm:mt-12 sm:px-10 sm:py-10">
          <p className="eyebrow text-gold">Anupam Properties</p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-3xl">
            Discuss this map with the team
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#e8e2d6]">
            Call or send an enquiry if you want to talk through this pocket or plan a site visit.
          </p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {showCta ? (
              child.cta_url!.startsWith("/") ? (
                <Link href={child.cta_url!} className="btn btn-gold w-full sm:w-auto">
                  {child.cta_text}
                </Link>
              ) : (
                <a href={child.cta_url!} className="btn btn-gold w-full sm:w-auto" target="_blank" rel="noopener noreferrer">
                  {child.cta_text}
                </a>
              )
            ) : (
              <Link href="/contact" className="btn btn-gold w-full sm:w-auto">
                Enquire Now
              </Link>
            )}
            <Link href={parentPath} className="btn btn-ghost w-full text-white sm:w-auto">
              <span className="sm:hidden">More maps</span>
              <span className="hidden sm:inline">More maps in {parent.heading}</span>
            </Link>
          </div>
        </div>

        {related.length ? (
          <div className="mt-10 sm:mt-12">
            <h2 className="break-words text-lg font-semibold tracking-tight sm:text-xl">More maps in {parent.heading}</h2>
            <div className="mt-5 grid grid-cols-2 items-start gap-2 min-[420px]:gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <SiteMapCard key={item.id} item={item} parentSlug={parent.slug} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
      </div>
    </>
  );
}
