import PageHero from "@/components/site/PageHero";
import SiteMapCard from "@/components/site/SiteMapCard";
import { MEDIA } from "@/lib/media";
import { getSitePage } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";
import { getPublicSiteMapTree } from "@/lib/site-maps";

export async function generateMetadata() {
  const page = await getSitePage("site-maps");
  return pageMetadata({
    title: page.seo_title || "Site Maps | Anupam Properties",
    description: page.seo_description || "Open maps for Greater Noida, Noida and the YEIDA Yamuna Expressway corridor.",
    path: "/site-maps",
  });
}

export default async function SiteMapsPage() {
  const [page, tree] = await Promise.all([getSitePage("site-maps"), getPublicSiteMapTree()]);

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || "Site Maps"}
        title={storedCopy(page.title)}
        description={storedCopy(page.description || "") || undefined}
        image={page.hero_image_url || MEDIA.yeida}
        crumbs={[{ href: "/", label: "Home" }, { label: "Site Maps" }]}
      />
      <div className="container-wide py-8 sm:py-12 md:py-16">
        {tree.length === 0 ? (
          <p className="text-sm text-muted">Site maps will appear here once they are published.</p>
        ) : (
          <section className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tree.map((map) => (
              <SiteMapCard key={map.id} item={map} sectorCount={map.children.length} />
            ))}
          </section>
        )}
      </div>
    </>
  );
}
