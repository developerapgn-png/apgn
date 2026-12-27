import Link from "next/link";
import { Suspense } from "react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import JsonLd from "@/components/site/JsonLd";
import PageHero from "@/components/site/PageHero";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import PropertyResults from "@/components/site/PropertyResults";
import { breadcrumbJsonLd } from "@/lib/seo";
import type { PropertySearchParams } from "@/lib/types";

export default function SeoLanding({
  eyebrow,
  title,
  description,
  image,
  path,
  crumbs,
  intro,
  points,
  faqs,
  searchParams,
  lockMarket,
  listingParams,
  action,
  ctaHref,
  ctaLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  path: string;
  crumbs: { href?: string; label: string }[];
  intro: string[];
  points: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  searchParams: Promise<PropertySearchParams>;
  lockMarket?: string;
  listingParams: PropertySearchParams;
  action: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          crumbs.map((item, index) => ({
            name: item.label,
            path: item.href || (index === crumbs.length - 1 ? path : undefined),
          })),
        )}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        image={image}
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-wide grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            {intro.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-sm leading-7 text-muted first:mt-0">
                {paragraph}
              </p>
            ))}
            <div className="mt-8 grid gap-4">
              {points.map((point) => (
                <article key={point.title} className="border-t border-line pt-4">
                  <h2 className="text-xl font-medium">{point.title}</h2>
                  <p className="mt-2 text-sm leading-7 text-muted">{point.text}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-card p-6">
            <h2 className="text-2xl font-medium">Send a requirement</h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              Share the location, plot size or budget you want to discuss. The Greater Noida team will respond with the published contact details.
            </p>
            <div className="mt-5">
              <GeneralEnquiryForm market="yeida" />
            </div>
          </div>
        </div>
      </section>
      <section className="section bg-card">
        <div className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="headline">Published listings</h2>
            <Link href={ctaHref} className="text-sm font-medium text-gold-deep">
              {ctaLabel}
            </Link>
          </div>
          <div className="mt-8">
            <Suspense fallback={<p>Loading listings...</p>}>
              <PropertyAccessGate sourcePath={path} sourceLabel={title}>
                <LandingResults
                  searchParams={searchParams}
                  lockMarket={lockMarket}
                  listingParams={listingParams}
                  action={action}
                />
              </PropertyAccessGate>
            </Suspense>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-wide">
          <h2 className="headline">Questions buyers ask</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {faqs.map((item) => (
              <details key={item.question} className="py-4">
                <summary className="cursor-pointer font-medium">{item.question}</summary>
                <p className="mt-2 text-sm leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

async function LandingResults({
  searchParams,
  lockMarket,
  listingParams,
  action,
}: {
  searchParams: Promise<PropertySearchParams>;
  lockMarket?: string;
  listingParams: PropertySearchParams;
  action: string;
}) {
  const params = await searchParams;
  return (
    <PropertyResults
      lockMarket={lockMarket}
      lockCategory={listingParams.category}
      lockLocation={listingParams.location}
      action={action}
      searchParams={{
        ...params,
        ...listingParams,
      }}
    />
  );
}
