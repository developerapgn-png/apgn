import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { PhoneAppIcon, WhatsAppAppIcon } from "@/components/site/BrandIcons";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import BlogCard from "@/components/site/BlogCard";
import CategoryShowcase from "@/components/site/CategoryShowcase";
import CollapsibleSection from "@/components/site/CollapsibleSection";
import EmptyState from "@/components/site/EmptyState";
import FeaturedShowcase from "@/components/site/FeaturedShowcase";
import AboutCareer from "@/components/site/AboutCareer";
import Hero from "@/components/site/Hero";
import JsonLd from "@/components/site/JsonLd";
import Reveal from "@/components/site/Reveal";
import SocialFeedSection, { SocialFeedFallback } from "@/components/site/SocialFeedSection";
import {
  getBlogs,
  getCategories,
  getFeaturedProperties,
  getPublishedProperties,
  getLocations,
  getSitePage,
  getSiteSettings,
} from "@/lib/queries";
import { formatListNumber, formatPhoneForTel } from "@/lib/format";
import { homepageHeroUrl, MEDIA } from "@/lib/media";
import { HOME_FAQS } from "@/lib/faqs";
import { pageExtra, type SitePage } from "@/lib/pages";
import { pageMetadata } from "@/lib/seo";
import { ESTABLISHED_YEAR } from "@/lib/company";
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
    image: homepageHeroUrl(page.hero_image_url),
  });
}

export default async function HomePage() {
  const [settings, page, categories, locations, featured, yeidaFeatured, blogs] =
    await Promise.all([
      getSiteSettings(),
      getSitePage("home"),
      getCategories(),
      getLocations(),
      getPublishedProperties(undefined, 12),
      getFeaturedProperties("yeida", 12),
      getBlogs(3),
    ]);

  const yeidaLocations = locations.filter(
    (location) => location.kind !== "state" && location.markets?.slug === "yeida",
  );
  const journalPosts = blogs;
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
        year={ESTABLISHED_YEAR}
        headline={storedCopy(page.title, "Buy or sell property in YEIDA and Greater Noida")}
        intro={storedCopy(
          page.description,
          "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Search current listings or send your requirement.",
        )}
        propertyTypes={heroPropertyTypes(categories)}
        phone={formatPhoneForTel(settings.phones[0] || settings.whatsapp_number)}
        whatsappHref={whatsappHref}
        imageUrl={homepageHeroUrl(page.hero_image_url)}
      />

      <section className="bg-card pt-8 pb-14 md:pt-10 md:pb-16 lg:pt-12 lg:pb-20">
        <div className="container-wide">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <h2 className="headline">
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
              <Link href="/properties" className="btn btn-outline w-full text-ink sm:w-auto">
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

      <section className="bg-black pt-8 pb-14 text-white md:pt-10 md:pb-20 lg:pt-12 lg:pb-24">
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
                <Link href="/properties" className="btn btn-gold w-full sm:w-auto">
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
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map(([title, text], index) => (
              <article key={title} className="rounded-xl border border-line bg-background p-5 sm:p-6 md:p-8">
                <p className="text-sm text-gold-deep">{formatListNumber(index)}</p>
                <h3 className="mt-3 text-xl font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-black text-white">
        <div className="absolute inset-0">
          <Image src={MEDIA.yeida} alt="YEIDA and Yamuna Expressway corridor" fill className="object-cover" sizes="100vw" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_22_22_/_0.62)_0%,rgb(22_22_22_/_0.34)_52%,rgb(22_22_22_/_0.18)_100%)]" />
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
              <div className="grid gap-3 sm:grid-cols-2">
                {yeidaLocations.map((location, index) => (
                  <Link
                    key={location.slug}
                    href={`/yeida/${location.slug}`}
                    className="group rounded-xl bg-black/70 p-5 transition-colors hover:bg-black"
                  >
                    <p className="text-sm text-gold">{formatListNumber(index)}</p>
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

      <AboutCareer />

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
          {journalPosts.length ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {journalPosts.map((post) => (
                <BlogCard key={post.id} post={post} tone="dark" />
              ))}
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

      <Suspense fallback={<SocialFeedFallback />}>
        <SocialFeedSection
          instagramUrl={settings.social_links?.instagram}
          instagramReelUrls={settings.social_links?.instagram_reels}
          youtubeUrl={settings.social_links?.youtube}
        />
      </Suspense>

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
                    <PhoneAppIcon size={22} />
                    {phone}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex min-w-0 items-center gap-2 break-all">
                  <Mail className="h-4 w-4 text-gold-deep" />
                  {settings.email}
                </a>
              </li>
              {settings.whatsapp_number ? (
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    <WhatsAppAppIcon size={22} />
                    WhatsApp {settings.whatsapp_number}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-white p-5 sm:p-6 md:p-8">
            <GeneralEnquiryForm market="yeida" />
          </div>
        </div>
      </section>
    </>
  );
}
