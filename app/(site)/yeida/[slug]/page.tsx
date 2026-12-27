import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageHero from "@/components/site/PageHero";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import PropertyResults from "@/components/site/PropertyResults";
import RichContent from "@/components/site/RichContent";
import { CATEGORY_MEDIA, MEDIA } from "@/lib/media";
import { getCategories, getLocationBySlug } from "@/lib/queries";
import { stripHtml } from "@/lib/sanitize-html";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await getCategories();
  const categoryMatch = categories.find((item) => item.slug === slug);
  if (categoryMatch) {
    return pageMetadata({
      title:
        categoryMatch.slug === "residential-plots"
          ? "YEIDA Residential Plots for Sale | Anupam Properties"
          : `${categoryMatch.name} in YEIDA | Anupam Properties`,
      description:
        categoryMatch.slug === "residential-plots"
          ? "Search published YEIDA residential plots with Anupam Properties, then enquire from the Greater Noida office."
          : `Published YEIDA ${categoryMatch.name.toLowerCase()} listings from Anupam Properties.`,
      path: `/yeida/${slug}`,
    });
  }
  const location = await getLocationBySlug("yeida", slug);
  if (!location) notFound();
  return pageMetadata({
    title: location.seo_title || `${location.name} Property | Anupam Properties`,
    description: location.seo_description || location.summary || location.name,
    path: `/yeida/${slug}`,
  });
}

export default function YeidaSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<PropertySearchParams>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading...</div>}>
      <YeidaSlugContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function YeidaSlugContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<PropertySearchParams>;
}) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  const isCategory = Boolean(category);
  const location = isCategory ? null : await getLocationBySlug("yeida", slug);
  if (!isCategory && !location) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "YEIDA", path: "/yeida" },
          { name: category?.name || location?.name || slug, path: `/yeida/${slug}` },
        ])}
      />
      <PageHero
        eyebrow="YEIDA"
        title={
          category?.slug === "residential-plots"
            ? "YEIDA residential plots"
            : category?.name || location?.name || slug
        }
        description={
          location?.summary ||
          stripHtml(location?.body) ||
          category?.description ||
          "Published YEIDA listings for this category or location."
        }
        image={CATEGORY_MEDIA[slug] || MEDIA.yeida}
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/yeida", label: "YEIDA" },
          { label: category?.name || location?.name || slug },
        ]}
      />
      <div className="container-wide py-12 md:py-16">
        {location?.body ? <RichContent value={location.body} className="mb-10 max-w-3xl leading-7 text-muted" /> : null}
        <Suspense fallback={<p>Loading listings...</p>}>
          <PropertyAccessGate
            sourcePath={`/yeida/${slug}`}
            sourceLabel={category?.name || location?.name || "YEIDA listings"}
          >
            <YeidaResults
              searchParams={searchParams}
              category={isCategory ? slug : undefined}
              location={!isCategory ? slug : undefined}
            />
          </PropertyAccessGate>
        </Suspense>
      </div>
    </>
  );
}

async function YeidaResults({
  searchParams,
  category,
  location,
}: {
  searchParams: Promise<PropertySearchParams>;
  category?: string;
  location?: string;
}) {
  const params = await searchParams;
  return (
    <PropertyResults
      lockMarket="yeida"
      action={category ? `/yeida/${category}` : `/yeida/${location}`}
      searchParams={{
        ...params,
        market: "yeida",
        category: category || params.category,
        location: location || params.location,
      }}
    />
  );
}
