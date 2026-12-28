import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageHero from "@/components/site/PageHero";
import NestedSiteMapBrowser from "@/components/site/NestedSiteMapBrowser";
import JsonLd from "@/components/site/JsonLd";
import { MEDIA } from "@/lib/media";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getPublicSiteMapBySlug } from "@/lib/site-maps";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublicSiteMapBySlug(slug);
  if (!item) notFound();
  return pageMetadata({
    title: `${item.heading} Site Maps | Anupam Properties`,
    description: item.description || `Open ${item.heading} maps and sector maps from Anupam Properties.`,
    path: `/site-maps/${item.slug}`,
    image: item.image_url,
  });
}

export default function SiteMapCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading maps...</div>}>
      <SiteMapCategory params={params} />
    </Suspense>
  );
}

async function SiteMapCategory({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublicSiteMapBySlug(slug);
  if (!item) notFound();
  const showCta = Boolean(item.cta_text && item.cta_url);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Site Maps", path: "/site-maps" },
          { name: item.heading, path: `/site-maps/${item.slug}` },
        ])}
      />
      <PageHero
        eyebrow="Site Maps"
        title={item.heading}
        description={item.description || undefined}
        image={item.image_url || MEDIA.yeida}
        compact
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/site-maps", label: "Site Maps" },
          { label: item.heading },
        ]}
      />
      <section className="container-wide min-w-0 space-y-4 overflow-x-hidden py-4 sm:space-y-6 sm:py-6">
        {showCta ? (
          <div className="flex flex-wrap gap-2">
            {item.cta_url!.startsWith("/") ? (
              <Link href={item.cta_url!} className="btn btn-gold">
                {item.cta_text}
              </Link>
            ) : (
              <a href={item.cta_url!} className="btn btn-gold" target="_blank" rel="noopener noreferrer">
                {item.cta_text}
              </a>
            )}
          </div>
        ) : null}
        <NestedSiteMapBrowser maps={item.children} parentSlug={item.slug} />
      </section>
    </>
  );
}
