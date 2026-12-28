import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/site/JsonLd";
import PageHero from "@/components/site/PageHero";
import AnimatedStats from "@/components/site/AnimatedStats";
import {
  DIRECTOR_NAME,
  HEAD_OFFICE_LABEL,
  SITE_OFFICE_LABEL,
} from "@/lib/company";
import { MEDIA } from "@/lib/media";
import { aboutContentImages, pageParagraphs } from "@/lib/pages";
import { getSitePage } from "@/lib/queries";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";

export async function generateMetadata() {
  const page = await getSitePage("about");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/about",
    image: page.hero_image_url,
  });
}

export default async function AboutPage() {
  const page = await getSitePage("about");
  const paragraphs = pageParagraphs(page.body);
  const images = aboutContentImages(page);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      <PageHero
        eyebrow={page.eyebrow || "About Us"}
        title={storedCopy(page.title)}
        description={storedCopy(page.description) || undefined}
        image={page.hero_image_url || MEDIA.yeida}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || "About Us" }]}
      />

      <section className="section">
        <div className="container-wide grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="min-w-0">
            <p className="eyebrow">The firm</p>
            <h2 className="headline mt-3 max-w-xl">Led by {DIRECTOR_NAME}, from the published offices.</h2>
            <div className="mt-6 max-w-2xl space-y-5 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              {paragraphs.length ? (
                paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              ) : (
                <p>{page.description}</p>
              )}
            </div>
            <p className="mt-8 text-sm leading-7 text-muted">
              {HEAD_OFFICE_LABEL} and {SITE_OFFICE_LABEL} are listed on the Contact page, with the published phone numbers and WhatsApp.
            </p>
            <Link href="/contact" className="btn btn-gold enquire-shine mt-6">
              Talk to the team
            </Link>
          </div>

          {images.length ? (
            <div className={`grid gap-3 ${images.length > 1 ? "sm:grid-cols-2 lg:grid-cols-1" : ""}`}>
              {images.map((src, index) => (
                <div
                  key={src}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-[#f6f3ec]"
                >
                  <Image
                    src={src}
                    alt={index === 0 ? "Anupam Properties office" : "YEIDA and Yamuna Expressway corridor"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 42vw"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="border-t border-line bg-[#1a1a1a]">
        <div className="container-wide py-10 sm:py-12">
          <AnimatedStats interactive />
        </div>
      </section>
    </>
  );
}
