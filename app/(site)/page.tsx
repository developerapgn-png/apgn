import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import CategoryShowcase from "@/components/site/CategoryShowcase";
import CollapsibleSection from "@/components/site/CollapsibleSection";
import EmptyState from "@/components/site/EmptyState";
import FeaturedShowcase from "@/components/site/FeaturedShowcase";
import Hero from "@/components/site/Hero";
import JsonLd from "@/components/site/JsonLd";
import Reveal from "@/components/site/Reveal";
import SearchForm from "@/components/site/SearchForm";
import {
  getBlogs,
  getCategories,
  getFeaturedProperties,
  getPublishedProperties,
  getLocations,
  getMarkets,
  getProjects,
  getSitePage,
  getSiteSettings,
} from "@/lib/queries";
import { formatDate, formatPhoneForTel } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { optimizedImageUrl } from "@/lib/image-url";
import { HOME_FAQS } from "@/lib/faqs";
import { pageExtra, type SitePage } from "@/lib/pages";
import { pageMetadata } from "@/lib/seo";
import { storedCopy } from "@/lib/seo-copy";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { Category } from "@/lib/types";

function homeCopy(page: SitePage, key: string, fallback: string) {
  return storedCopy(pageExtra(page, key), fallback);
}

const HERO_PROPERTY_LABELS: Record<string, string> = {
  "residential-plots": "Plot",
  flats: "Residence",
  "commercial-plots": "Commercial Plot",
  "industrial-plots": "Industrial Plot",
  "agricultural-land": "Agricultural Land",
};

const HERO_PROPERTY_ORDER = [
  "residential-plots",
  "flats",
  "commercial-plots",
  "industrial-plots",
  "agricultural-land",
];

function heroPropertyTypes(categories: Category[]) {
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  const labels: string[] = [];

  for (const slug of HERO_PROPERTY_ORDER) {
    const category = bySlug.get(slug);
    if (!category) continue;
    labels.push(HERO_PROPERTY_LABELS[slug] || category.name);
    bySlug.delete(slug);
  }

  for (const category of categories) {
    if (bySlug.has(category.slug)) labels.push(category.name);
  }

  return labels;
}

export async function generateMetadata() {
  const page = await getSitePage("home");
  return pageMetadata({
    title: storedCopy(page.seo_title || page.title),
    description: storedCopy(page.seo_description || page.description || ""),
    path: "/",
    image: page.hero_image_url,
  });
}

export default async function HomePage() {
  const [settings, page, markets, categories, locations, featured, yeidaFeatured, projects, blogs] =
    await Promise.all([
      getSiteSettings(),
      getSitePage("home"),
      getMarkets(),
      getCategories(),
      getLocations(),
      getPublishedProperties(undefined, 12),
      getFeaturedProperties("yeida", 12),
      getProjects(undefined, true),
      getBlogs(3),
    ]);

  const yeidaLocations = locations.filter(
    (location) => location.kind !== "state" && location.markets?.slug === "yeida",
  );
  const searchLocations = locations.filter((location) => location.kind !== "state");
  const homepageProjects = projects.slice(0, 3);
  const [leadPost, ...otherPosts] = blogs;
  const whatsappHref = whatsappUrl(
    settings.whatsapp_number,
    defaultWhatsAppMessage(settings.business_name),
  );

  const services = [
    [
      "Property Buying Assistance",
      "Explore verified residential and commercial properties across prime locations. We help you find the right property that matches your budget, lifestyle, and investment goals.",
    ],
    [
      "Real Estate Investment Advisory",
      "Make informed investment decisions with expert guidance. We identify high-growth projects and locations to help you achieve maximum returns and long-term value.",
    ],
    [
      "Market Analysis & Insights",
      "Stay ahead with accurate market trends, pricing insights, and location analysis. Our research-driven approach ensures smarter buying, selling, and investment choices.",
    ],
    [
      "Property Selling & Leasing",
      "Sell or lease your property faster with our strategic marketing and strong buyer network. From pricing to closure, we handle the entire process seamlessly.",
    ],
    [
      "Home Loan & Financial Support",
      "Get easy access to home loans and financial solutions through our trusted banking partners. We assist with loan approvals, documentation, and best interest rates.",
    ],
    [
      "End-to-End Real Estate Support",
      "From site visits and legal checks to possession and after-sales support, we provide complete assistance to ensure a smooth and stress-free real estate experience.",
    ],
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <Hero
        year={settings.established_year}
        headline={storedCopy(page.title, "Buy or sell property in YEIDA and Greater Noida")}
        intro={storedCopy(
          page.description,
          "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Search current listings or send your requirement.",
        )}
        propertyTypes={heroPropertyTypes(categories)}
        phone={formatPhoneForTel(settings.phones[0] || settings.whatsapp_number)}
        whatsappHref={whatsappHref}
      />

      <section className="bg-black text-white">
        <div className="container-wide grid lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col justify-between px-0 py-12 lg:py-16 lg:pr-12">
            <div>
              <h2 className="headline">{pageExtra(page, "discovery_heading")}</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-silver">
                {pageExtra(page, "discovery_text")}
              </p>
            </div>
            <Link href="/contact" className="mt-10 text-sm text-gold">
              {pageExtra(page, "discovery_cta")}
            </Link>
          </div>
          <div className="border-t border-white/10 lg:border-t-0 lg:border-l">
            <SearchForm
              markets={markets}
              categories={categories}
              locations={searchLocations}
              tone="dark"
            />
          </div>
        </div>
      </section>

      <section className="section bg-card">
        <div className="container-wide">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <p className="eyebrow">{homeCopy(page, "categories_eyebrow", "Property options")}</p>
                <h2 className="headline mt-3">
                  {homeCopy(page, "categories_heading", "Browse published listings")}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
                  {homeCopy(
                    page,
                    "categories_text",
                    "Open a category to review the properties currently published on this website.",
                  )}
                </p>
              </div>
              <Link href="/properties" className="btn btn-outline text-ink">
                View all listings
              </Link>
            </div>
          </Reveal>
          <div className="mt-10">
            <CategoryShowcase
              categories={categories.map((category) => ({
                ...category,
                href: `/properties?category=${category.slug}&market=yeida`,
              }))}
            />
          </div>
        </div>
      </section>

      <section className="bg-black py-16 text-white md:py-24">
        <div className="container-wide">
          <Reveal>
            <div className="grid gap-8 border-b border-white/10 pb-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div>
                <p className="eyebrow text-gold">{homeCopy(page, "featured_eyebrow", "Current listings")}</p>
                <h2 className="headline mt-3 max-w-3xl">
                  {homeCopy(page, "featured_heading", "Properties ready for a closer look")}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-silver">
                  {pageExtra(page, "featured_text") ||
                    "Review photographs, location and price on each published listing, then call, WhatsApp or send an enquiry."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 lg:justify-end">
                <p className="text-sm text-silver">
                  {featured.length} {featured.length === 1 ? "listing" : "listings"} on the website
                </p>
                <Link href="/properties" className="btn btn-gold">
                  Browse all listings
                </Link>
              </div>
            </div>
          </Reveal>
          <div className="mt-10">
            <FeaturedShowcase
              properties={featured}
              emptyTitle="Listings will appear here"
              emptyDescription="Published properties will show here. You can still send a requirement and the team will respond."
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <Reveal>
            <p className="eyebrow">How we help</p>
            <h2 className="headline mt-3">Our Real Estate Services</h2>
          </Reveal>
          <div className="mt-10 grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
            {services.map(([title, text], index) => (
              <article key={title} className="bg-background p-6 md:p-8">
                <p className="text-sm text-gold-deep">0{index + 1}</p>
                <h3 className="mt-3 text-xl font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-black text-white">
        <div className="absolute inset-0">
          <Image src={MEDIA.yeida} alt="YEIDA and Yamuna Expressway corridor" fill className="object-cover opacity-40" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/40" />
        </div>
        <div className="container-wide relative py-8 lg:py-10">
          <CollapsibleSection title={pageExtra(page, "yeida_heading")}>
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="max-w-lg text-sm leading-7 text-[#e4ddd0]">
                  {pageExtra(page, "yeida_text")}
                </p>
                <Link href="/yeida" className="btn btn-gold mt-8">
                  {pageExtra(page, "yeida_cta")}
                </Link>
              </div>
              <div className="grid gap-px bg-white/10 sm:grid-cols-2">
                {yeidaLocations.map((location, index) => (
                  <Link
                    key={location.slug}
                    href={`/yeida/${location.slug}`}
                    className="group bg-black/70 p-5 transition-colors hover:bg-black"
                  >
                    <p className="text-sm text-gold">0{index + 1}</p>
                    <p className="mt-3 text-lg font-medium">{location.name}</p>
                    <p className="mt-2 text-sm leading-6 text-silver">{location.summary}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold">
                      Open location <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            {yeidaFeatured.length ? (
              <div className="mt-10">
                <FeaturedShowcase
                  properties={yeidaFeatured}
                  emptyTitle="No published YEIDA listings yet"
                  emptyDescription="YEIDA properties will appear here after they are added and published in admin."
                />
              </div>
            ) : null}
          </CollapsibleSection>
        </div>
      </section>

      <section className="section bg-card">
        <div className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="headline">{pageExtra(page, "projects_heading")}</h2>
            </div>
            <Link href="/projects" className="text-sm font-medium text-gold-deep">
              View projects
            </Link>
          </div>
          {homepageProjects.length ? (
            <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {homepageProjects.map((project) => (
                <Link key={project.id} href={`/projects/${project.slug}`} className="group block">
                  <div className="image-reveal relative min-h-[220px] bg-soft">
                    {project.cover_image_url ? (
                      <Image
                        src={optimizedImageUrl(project.cover_image_url, 1200)}
                        alt={project.name}
                        fill
                        className="image-zoom object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-black" />
                    )}
                  </div>
                  <p className="mt-4 text-sm text-muted">{project.markets?.name}</p>
                  <p className="mt-1 text-2xl font-medium">{project.name}</p>
                  {project.locations?.name ? (
                    <p className="mt-1 text-sm text-muted">{project.locations.name}</p>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted">Published projects will appear here.</p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-wide grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <Reveal>
            <p className="text-[5.5rem] font-medium leading-none text-gold-deep md:text-[7.5rem]">
              {settings.established_year}
            </p>
            <p className="mt-4 text-sm text-muted">Year established</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">{pageExtra(page, "why_eyebrow")}</p>
            <h2 className="headline mt-3 max-w-3xl">{pageExtra(page, "why_heading")}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                [pageExtra(page, "why_1_title"), pageExtra(page, "why_1_text")],
                [pageExtra(page, "why_2_title"), pageExtra(page, "why_2_text")],
                [pageExtra(page, "why_3_title"), pageExtra(page, "why_3_text")],
              ].map(([title, text], index) => (
                <div key={title} className="border-t border-line pt-5">
                  <p className="text-sm text-gold-deep">0{index + 1}</p>
                  <h3 className="mt-3 text-lg font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 max-w-3xl text-sm leading-7 text-muted">
              {pageExtra(page, "why_text")}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-black text-white">
        <div className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="headline">{pageExtra(page, "journal_heading")}</h2>
            </div>
            <Link href="/blog" className="text-sm text-gold">
              View all
            </Link>
          </div>
          {leadPost ? (
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <Link href={`/blog/${leadPost.slug}`} className="group block">
                <div className="image-reveal relative min-h-[280px] bg-[#1a1916]">
                  {leadPost.featured_image_url ? (
                    <Image
                      src={optimizedImageUrl(leadPost.featured_image_url, 1400)}
                      alt={leadPost.title}
                      fill
                      className="image-zoom object-cover"
                      sizes="60vw"
                    />
                  ) : null}
                </div>
                <p className="mt-5 text-sm text-gold">
                  {leadPost.blog_categories?.name || "Update"} · {formatDate(leadPost.published_at)}
                </p>
                <h3 className="mt-2 text-3xl font-medium">{leadPost.title}</h3>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-silver">{leadPost.excerpt}</p>
              </Link>
              <div className="divide-y divide-white/10">
                {otherPosts.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="block py-5">
                    <p className="text-sm text-gold">{post.blog_categories?.name || "Update"}</p>
                    <h3 className="mt-2 text-xl font-medium">{post.title}</h3>
                    <p className="mt-2 text-sm text-silver">{post.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title="No published articles yet"
                description="News and buyer guides will appear here after they are published from admin."
                actionHref="/blog"
                actionLabel="Open the journal"
              />
            </div>
          )}
        </div>
      </section>

      <section className="pt-14 pb-6 md:pt-[5.5rem] md:pb-8">
        <div className="container-wide">
          <h2 className="headline">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {HOME_FAQS.map((item) => (
              <details key={item.question} className="py-4">
                <summary className="cursor-pointer font-medium">{item.question}</summary>
                <p className="mt-2 text-sm leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white pt-8 pb-10 md:pt-8 md:pb-12">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="headline">{pageExtra(page, "contact_heading")}</h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
              {pageExtra(page, "contact_text")}
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {settings.phones.map((phone) => (
                <li key={phone}>
                  <a href={`tel:${formatPhoneForTel(phone)}`} className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gold-deep" />
                    {phone}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gold-deep" />
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="border border-line bg-white p-6 md:p-8">
            <GeneralEnquiryForm market="yeida" />
          </div>
        </div>
      </section>
    </>
  );
}
