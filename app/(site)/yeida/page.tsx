import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import CategoryShowcase from "@/components/site/CategoryShowcase";
import CollapsibleSection from "@/components/site/CollapsibleSection";
import FeaturedShowcase from "@/components/site/FeaturedShowcase";
import ProjectCard from "@/components/site/ProjectCard";
import JsonLd from "@/components/site/JsonLd";
import PageHero from "@/components/site/PageHero";
import { defaultPage, pageExtra } from "@/lib/pages";
import { getCategories, getFeaturedProperties, getLocations, getProjects, getPublishedProperties, getSitePage, isDholeraEnabled } from "@/lib/queries";
import { formatListNumber } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";

export async function generateMetadata() {
  const page = await getSitePage("yeida");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/yeida",
    image: page.hero_image_url,
  });
}

export default async function YeidaPage() {
  const [page, categories, locations, featured, published, projects] = await Promise.all([
    getSitePage("yeida"),
    getCategories(),
    getLocations("yeida"),
    getFeaturedProperties("yeida", 12),
    getPublishedProperties("yeida", 12),
    getProjects("yeida"),
  ]);
  const yeidaListings = featured.length ? featured : published;

  const places = locations.filter((location) => location.kind !== "state");
  const dholeraEnabled = await isDholeraEnabled();
  const defaults = defaultPage("yeida")?.extras || {};
  const faqs = [1, 2, 3, 4, 5, 6, 7, 8]
    .map((index) => {
      const question = pageExtra(page, `faq_${index}_q`);
      const answer = pageExtra(page, `faq_${index}_a`);
      if (!dholeraEnabled && /dholera/i.test(`${question} ${answer}`)) {
        return [defaults[`faq_${index}_q`] || "", defaults[`faq_${index}_a`] || ""];
      }
      return [question, answer];
    })
    .filter(([question, answer]) => question && answer);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={storedCopy(page.title)}
        description={storedCopy(page.description) || undefined}
        image={page.hero_image_url || MEDIA.yeida}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />

      <section className="section">
        <div className="container-wide">
          <h2 className="headline">{pageExtra(page, "categories_heading")}</h2>
          <div className="mt-8">
            <CategoryShowcase
              categories={categories.map((category) => ({
                ...category,
                href: `/yeida/${category.slug}`,
              }))}
            />
          </div>
        </div>
      </section>

      <section className="bg-black text-white">
        <div className="container-wide py-8 lg:py-10">
          <CollapsibleSection
            eyebrow={pageExtra(page, "locations_eyebrow")}
            title={pageExtra(page, "locations_heading")}
          >
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative min-h-[320px]">
                <Image src={MEDIA.yeida} alt="" fill className="object-cover opacity-70" sizes="50vw" />
              </div>
              <div className="px-0 pt-8 lg:px-10 lg:pt-0">
                <p className="max-w-xl text-sm leading-7 text-silver">
                  {pageExtra(page, "locations_text")}
                </p>
                <div className="mt-8 divide-y divide-white/10">
                  {places.map((location, index) => (
                    <Link key={location.slug} href={`/yeida/${location.slug}`} className="flex items-start justify-between gap-4 py-4">
                      <span>
                        <span className="text-sm text-gold">{formatListNumber(index)}</span>
                        <span className="mt-1 block text-lg font-medium">{location.name}</span>
                        <span className="mt-1 block text-sm text-silver">{location.summary}</span>
                      </span>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-gold" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </CollapsibleSection>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <h2 className="headline">{pageExtra(page, "featured_heading")}</h2>
          <div className="mt-8">
            <FeaturedShowcase
              properties={yeidaListings}
              emptyTitle="No YEIDA listings yet"
              emptyDescription="Publish YEIDA properties from admin to populate this section."
            />
          </div>
        </div>
      </section>

      <section className="section bg-card">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">{pageExtra(page, "context_eyebrow")}</p>
            <h2 className="headline mt-3">{pageExtra(page, "context_heading")}</h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              {page.body}
            </p>
          </div>
          <div>
            <h2 className="headline">Related YEIDA projects</h2>
            <div className="mt-6 grid gap-5">
              {projects.length ? (
                projects.slice(0, 4).map((project) => <ProjectCard key={project.id} project={project} />)
              ) : (
                <p className="text-sm text-muted">Published YEIDA projects will appear here.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <h2 className="headline">YEIDA FAQs</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {faqs.map(([question, answer]) => (
              <details key={question} className="py-4">
                <summary className="cursor-pointer font-medium">{question}</summary>
                <p className="mt-2 text-sm leading-7 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-black py-16 text-white">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="headline">{pageExtra(page, "enquiry_heading")}</h2>
            <p className="mt-3 text-sm leading-7 text-silver">{pageExtra(page, "enquiry_text")}</p>
            <Link href="/properties?market=yeida" className="btn btn-gold mt-6">
              Search YEIDA listings
            </Link>
          </div>
          <div className="form-dark rounded-xl bg-black-raised p-6 [&_span]:text-silver">
            <GeneralEnquiryForm market="yeida" />
          </div>
        </div>
      </section>
    </>
  );
}
