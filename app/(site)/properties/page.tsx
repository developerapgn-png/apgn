import { Suspense } from "react";
import Link from "next/link";
import JsonLd from "@/components/site/JsonLd";
import PageHero from "@/components/site/PageHero";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import PropertyQuoteRotator from "@/components/site/PropertyQuoteRotator";
import PropertyResults from "@/components/site/PropertyResults";
import { MEDIA } from "@/lib/media";
import { publicPageText } from "@/lib/pages";
import { getSitePage, isDholeraEnabled } from "@/lib/queries";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";
import type { PropertySearchParams } from "@/lib/types";

function hasListingFilters(params: PropertySearchParams) {
  return Object.values(params).some((value) => Boolean(value && String(value).trim()));
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  const [page, dholeraEnabled, params] = await Promise.all([
    getSitePage("properties"),
    isDholeraEnabled(),
    searchParams,
  ]);
  return pageMetadata({
    title: publicPageText("properties", page.seo_title || page.title, "seo_title", dholeraEnabled),
    description: publicPageText(
      "properties",
      page.seo_description || page.description,
      "seo_description",
      dholeraEnabled,
    ),
    path: "/properties",
    image: page.hero_image_url,
    index: !hasListingFilters(params),
  });
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  const page = await getSitePage("properties");
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Buy Property", path: "/properties" },
        ])}
      />
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={storedCopy(page.title)}
        description={storedCopy(page.description) || undefined}
        image={page.hero_image_url || MEDIA.hero}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />
      <PropertyQuoteRotator />
      <div className="container-wide pb-8 pt-1 md:pb-12 md:pt-2">
        <Suspense fallback={<p>Loading properties...</p>}>
          <PropertyAccessGate sourcePath="/properties" sourceLabel="Buy Property">
            <div className="mb-2 flex justify-start sm:justify-end">
              <Link href="/compare" className="text-sm font-medium text-gold-deep">
                Compare properties
              </Link>
            </div>
            <PropertiesLoader searchParams={searchParams} />
          </PropertyAccessGate>
        </Suspense>
      </div>
    </>
  );
}

async function PropertiesLoader({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  const params = await searchParams;
  return <PropertyResults searchParams={params} />;
}
