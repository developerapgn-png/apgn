import PageHero from "@/components/site/PageHero";
import GalleryBrowser from "@/components/site/GalleryBrowser";
import { MEDIA } from "@/lib/media";
import { getGalleryItems } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo Gallery | Anupam Properties",
  description: "Browse photographs from published Anupam Properties listings and projects.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Photographs from published listings and projects"
        description="Open a photograph to browse the gallery, then continue to the property or project page."
        image={MEDIA.hero}
        crumbs={[{ href: "/", label: "Home" }, { label: "Gallery" }]}
      />
      <section className="container-wide py-12 md:py-16">
        <GalleryBrowser items={items} />
      </section>
    </>
  );
}
