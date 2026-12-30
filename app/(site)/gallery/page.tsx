import PageHero from "@/components/site/PageHero";
import GalleryBrowser from "@/components/site/GalleryBrowser";
import { MEDIA } from "@/lib/media";
import { getGalleryItems, getSitePage } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";

export async function generateMetadata() {
  const page = await getSitePage("gallery");
  return pageMetadata({
    title: storedCopy(page.seo_title || page.title),
    description: storedCopy(page.seo_description || page.description || ""),
    path: "/gallery",
    image: page.hero_image_url,
  });
}

export default async function GalleryPage() {
  const [page, items] = await Promise.all([getSitePage("gallery"), getGalleryItems()]);

  return (
    <>
      <PageHero
        eyebrow={page.eyebrow || "Gallery"}
        title={storedCopy(page.title)}
        description={storedCopy(page.description || "") || undefined}
        image={page.hero_image_url || MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: "Gallery" }]}
      />
      <section className="container-wide py-8 sm:py-12 md:py-16">
        <GalleryBrowser items={items} />
      </section>
    </>
  );
}
