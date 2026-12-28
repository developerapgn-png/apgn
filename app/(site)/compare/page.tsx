import Link from "next/link";
import { Suspense } from "react";
import CompareButton from "@/components/site/CompareButton";
import CompareSync from "@/components/site/CompareSync";
import PageHero from "@/components/site/PageHero";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import { MEDIA } from "@/lib/media";
import { getPublishedProperties, getPublishedPropertiesBySlugs } from "@/lib/queries";
import {
  COMPARISON_ROWS,
  buildComparisonInsights,
  comparisonValue,
  propertyExtraFields,
} from "@/lib/property-info";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Compare Properties | Anupam Properties",
  description: "Compare published Anupam Properties listings side by side, including price, area, location and the details stored for each property.",
  path: "/compare",
  image: MEDIA.hero,
  index: false,
});

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading comparison...</div>}>
      <CompareContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  const params = await searchParams;
  const slugs = (params.p || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  const [selected, published] = await Promise.all([
    getPublishedPropertiesBySlugs(slugs),
    getPublishedProperties(undefined, 24),
  ]);
  const insights = selected.length >= 2 ? buildComparisonInsights(selected) : [];
  const extraLabels = [...new Set(selected.flatMap((property) => propertyExtraFields(property).map((item) => item.label)))];

  return (
    <>
      <CompareSync items={selected.map((property) => ({ slug: property.slug, title: property.title }))} />
      <PageHero
        eyebrow="Compare"
        title="Compare properties side by side"
        description="Select up to three published listings. The comparison uses only the details stored for each property."
        image={MEDIA.hero}
        crumbs={[{ href: "/", label: "Home" }, { label: "Compare" }]}
      />
      <PropertyAccessGate sourcePath="/compare" sourceLabel="Compare properties">
      <section className="section">
        <div className="container-wide">
          {selected.length >= 2 ? (
            <>
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="min-w-[36rem] w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-card">
                      <th className="px-4 py-3 font-medium">Detail</th>
                      {selected.map((property) => (
                        <th key={property.id} className="px-4 py-3 font-medium">
                          <Link href={`/properties/${property.slug}`} className="text-gold-deep">
                            {property.title}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.key} className="border-b border-line align-top">
                        <th className="px-4 py-3 font-medium text-muted">{row.label}</th>
                        {selected.map((property) => (
                          <td key={`${property.id}-${row.key}`} className="px-4 py-3">
                            {comparisonValue(property, row.key)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {extraLabels.map((label) => (
                      <tr key={label} className="border-b border-line align-top">
                        <th className="px-4 py-3 font-medium text-muted">{label}</th>
                        {selected.map((property) => (
                          <td key={`${property.id}-${label}`} className="px-4 py-3">
                            {comparisonValue(property, label)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-10 grid gap-4 lg:grid-cols-3">
                {insights.map((item) => (
                  <article key={item.slug} className="rounded-xl border border-line bg-white p-5">
                    <h2 className="text-xl font-medium">{item.title}</h2>
                    <p className="mt-4 text-sm font-medium text-gold-deep">Pros compared with the others</p>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                      {item.pros.map((pro) => (
                        <li key={pro}>{pro}</li>
                      ))}
                    </ul>
                    <p className="mt-4 text-sm font-medium text-gold-deep">Cons compared with the others</p>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                      {item.cons.map((con) => (
                        <li key={con}>{con}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm leading-7 text-muted">
              Add at least two published properties to see a side-by-side comparison and the relative pros and cons.
            </p>
          )}

          <div className="mt-12">
            <h2 className="headline">Published properties</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
              Add listings here, then open the comparison. You can also use Add to compare on a property card or listing page.
            </p>
            <div className="mt-6 grid gap-3">
              {published.map((property) => (
                <div key={property.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4">
                  <div>
                    <Link href={`/properties/${property.slug}`} className="font-medium">
                      {property.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {property.property_categories?.name || "Property"} · {property.locations?.name || "Location on request"}
                    </p>
                  </div>
                  <CompareButton slug={property.slug} title={property.title} refreshCompare />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </PropertyAccessGate>
    </>
  );
}
