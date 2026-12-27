import { Suspense } from "react";
import PageHero from "@/components/site/PageHero";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import PropertyResults from "@/components/site/PropertyResults";
import { MEDIA } from "@/lib/media";
import { notFound } from "next/navigation";
import { getSitePage, isDholeraEnabled } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export async function generateMetadata() {
  if (!(await isDholeraEnabled())) notFound();
  const page = await getSitePage("dholera-properties");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/dholera/properties",
    image: page.hero_image_url,
  });
}

export default async function DholeraPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<PropertySearchParams>;
}) {
  if (!(await isDholeraEnabled())) notFound();
  const page = await getSitePage("dholera-properties");
  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.dholera}
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/dholera", label: "Dholera" },
          { label: page.name },
        ]}
      />
      <div className="container-wide py-12 md:py-16">
        <Suspense fallback={<p>Loading Dholera properties...</p>}>
          <PropertyAccessGate sourcePath="/dholera/properties" sourceLabel="Dholera properties">
            <Loader searchParams={searchParams} />
          </PropertyAccessGate>
        </Suspense>
      </div>
    </>
  );
}

async function Loader({ searchParams }: { searchParams: Promise<PropertySearchParams> }) {
  const params = await searchParams;
  return (
    <PropertyResults
      lockMarket="dholera"
      action="/dholera/properties"
      searchParams={{ ...params, market: "dholera" }}
    />
  );
}
