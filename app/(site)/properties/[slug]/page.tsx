import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Bath, BedDouble, MapPin, Maximize2 } from "lucide-react";
import { PropertyEnquiryForm } from "@/components/forms/EnquiryForms";
import PropertyAccessGate from "@/components/site/PropertyAccessGate";
import RecordPropertyInterest from "@/components/site/RecordPropertyInterest";
import SavePropertyButton from "@/components/site/SavePropertyButton";
import { WhatsAppAppIcon } from "@/components/site/BrandIcons";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import CompareButton from "@/components/site/CompareButton";
import Gallery from "@/components/site/Gallery";
import JsonLd from "@/components/site/JsonLd";
import PropertyCard from "@/components/site/PropertyCard";
import RichContent from "@/components/site/RichContent";
import {
  propertyConsiderations,
  propertyHighlights,
  propertyInfoRows,
  visibleSpecs,
} from "@/lib/property-info";
import { getSiteUrl } from "@/lib/env";
import { formatArea, formatPrice, statusLabel } from "@/lib/format";
import { coverImage, getPropertyBySlug, getSimilarProperties, getSiteSettings } from "@/lib/queries";
import type { PropertyRecord, SiteSettings } from "@/lib/types";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { propertyWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();
  return pageMetadata({
    title: property.seo_title || `${property.title} | Anupam Properties`,
    description:
      property.seo_description ||
      property.short_description ||
      `${property.title} in ${property.locations?.name || "the listed location"}.`,
    path: `/properties/${property.slug}`,
    image: property.property_images?.[0]?.url,
  });
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="container-wide py-16">Loading property...</div>}>
      <PropertyDetail params={params} />
    </Suspense>
  );
}

async function PropertyDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [property, settings] = await Promise.all([getPropertyBySlug(slug), getSiteSettings()]);
  if (!property) notFound();

  return (
    <PropertyAccessGate
      sourcePath={`/properties/${property.slug}`}
      sourceLabel={`Property page: ${property.title}`}
      propertySlug={property.slug}
      propertyTitle={property.title}
    >
      <RecordPropertyInterest slug={property.slug} />
      <PropertyDetailContent property={property} settings={settings} />
    </PropertyAccessGate>
  );
}

async function PropertyDetailContent({
  property,
  settings,
}: {
  property: PropertyRecord;
  settings: SiteSettings;
}) {
  const similar = await getSimilarProperties(property);
  const images = [...(property.property_images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const specs = visibleSpecs(property);
  const highlights = propertyHighlights(property);
  const considerations = propertyConsiderations(property);
  const extraInfo = propertyInfoRows(property);
  const bathrooms = property.specs?.bathrooms ?? property.specs?.Bathrooms;
  const wa = whatsappUrl(
    settings.whatsapp_number,
    propertyWhatsAppMessage({
      title: property.title,
      location: property.locations?.name,
      category: property.property_categories?.name,
      market: property.markets?.name,
      url: `${getSiteUrl()}/properties/${property.slug}`,
    }),
  );

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Buy Property", path: "/properties" },
          { name: property.title, path: `/properties/${property.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          name: property.title,
          description: property.short_description || property.description,
          url: `${getSiteUrl()}/properties/${property.slug}`,
          image: coverImage(property)?.url,
          datePosted: property.created_at,
          address: {
            "@type": "PostalAddress",
            addressLocality: property.locations?.name || "Greater Noida",
            addressRegion: "Uttar Pradesh",
            addressCountry: "IN",
          },
          broker: {
            "@type": "RealEstateAgent",
            name: "Anupam Properties",
            url: getSiteUrl(),
          },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            availability:
              property.property_status === "sold"
                ? "https://schema.org/SoldOut"
                : "https://schema.org/InStock",
            url: `${getSiteUrl()}/properties/${property.slug}`,
            ...(property.price != null && property.price_visible && !property.price_on_request
              ? { price: property.price }
              : {}),
          },
        }}
      />
      <div className="bg-black text-white">
        <div className="container-wide py-8">
          <Breadcrumbs
            tone="dark"
            items={[
              { href: "/", label: "Home" },
              { href: "/properties", label: "Buy Property" },
              { label: property.title },
            ]}
          />
        </div>
      </div>
      <div className="container-wide grid gap-8 py-8 sm:gap-10 sm:py-10 lg:grid-cols-[1.35fr_0.75fr] lg:py-14">
        <div>
          <Gallery images={images} title={property.title} />
          <p className="mt-8 text-sm text-gold-deep">
            {property.property_categories?.name} · {property.markets?.name} · {statusLabel(property.property_status)}
          </p>
          <h1 className="headline mt-3 break-words">{property.title}</h1>
          <p className="mt-3 inline-flex items-center gap-2 text-muted">
            <MapPin className="h-4 w-4 text-gold-deep" />
            {property.locations?.name || "Location on request"}
          </p>
          <p className="mt-5 text-3xl font-medium text-gold-deep">
            {formatPrice(property.price, property.price_on_request, property.price_visible)}
          </p>
          <div className="mt-5 flex flex-wrap gap-5 text-sm text-muted">
            {formatArea(property.area_value, property.area_unit) ? (
              <span className="inline-flex items-center gap-2">
                <Maximize2 className="h-4 w-4" />
                {formatArea(property.area_value, property.area_unit)}
              </span>
            ) : null}
            {property.bedrooms ? (
              <span className="inline-flex items-center gap-2">
                <BedDouble className="h-4 w-4" />
                {property.bedrooms} bed
              </span>
            ) : null}
            {bathrooms ? (
              <span className="inline-flex items-center gap-2">
                <Bath className="h-4 w-4" />
                {String(bathrooms)} bath
              </span>
            ) : null}
          </div>
          {property.description ? (
            <RichContent value={property.description} className="mt-8 leading-7 text-muted" />
          ) : null}
          {specs.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-medium">Specifications</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {specs.map(([key, value]) => (
                  <div key={key} className="grid gap-2 py-3 sm:grid-cols-[180px_1fr]">
                    <dt className="text-sm text-muted">{statusLabel(key)}</dt>
                    <dd className="font-medium">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          {property.amenities?.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-medium">Amenities</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {property.amenities.map((item) => (
                  <li key={item} className="rounded-lg border border-line px-3 py-1 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {highlights.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-medium">Highlights</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted">
                {highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {considerations.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-medium">Considerations</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted">
                {considerations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {extraInfo.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-medium">Additional information</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {extraInfo.map(([label, value]) => (
                  <div key={label} className="grid gap-2 py-3 sm:grid-cols-[180px_1fr]">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <CompareButton slug={property.slug} title={property.title} />
            <SavePropertyButton slug={property.slug} />
          </div>
          {property.projects ? (
            <p className="mt-8">
              Project:{" "}
              <Link href={`/projects/${property.projects.slug}`} className="font-medium text-gold-deep">
                {property.projects.name}
              </Link>
            </p>
          ) : null}
          {property.map_url ? (
            <p className="mt-4">
              <a href={property.map_url} className="inline-flex items-center gap-2 font-medium text-gold-deep" target="_blank" rel="noreferrer">
                <MapPin className="h-4 w-4" />
                View location map
              </a>
            </p>
          ) : null}
        </div>
        <aside id="enquire" className="h-fit rounded-xl border border-line bg-card p-5 text-foreground sm:p-6 md:p-7">
          <p className="eyebrow text-gold-deep">Enquiry</p>
          <h2 className="mt-3 text-2xl font-medium">Enquire about this property</h2>
          <div className="mt-5">
            <PropertyEnquiryForm propertyId={property.id} />
          </div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-4 w-full">
            <WhatsAppAppIcon size={22} />
            WhatsApp enquiry
          </a>
        </aside>
      </div>
      {similar.length ? (
        <div className="container-wide pb-16">
          <h2 className="headline">Similar properties</h2>
          <div className="mt-6 grid gap-4">
            {similar.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
