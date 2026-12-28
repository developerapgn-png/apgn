import { Mail, MapPin } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import { PhoneAppIcon, WhatsAppAppIcon } from "@/components/site/BrandIcons";
import { HEAD_OFFICE_LABEL, SITE_OFFICE_LABEL } from "@/lib/company";
import PageHero from "@/components/site/PageHero";
import SocialLinks from "@/components/site/SocialLinks";
import { formatPhoneForTel } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { pageExtra } from "@/lib/pages";
import { getSiteUrl } from "@/lib/env";
import { getSitePage, getSiteSettings } from "@/lib/queries";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, mapsEmbedUrl, mapsSearchUrl, pageMetadata } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata() {
  const page = await getSitePage("contact");
  return pageMetadata({
    title: page.seo_title || page.title,
    description: page.seo_description || page.description || "",
    path: "/contact",
    image: page.hero_image_url,
  });
}

export default async function ContactPage() {
  const [settings, page] = await Promise.all([getSiteSettings(), getSitePage("contact")]);
  const wa = whatsappUrl(settings.whatsapp_number, defaultWhatsAppMessage(settings.business_name));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Anupam Properties",
          url: `${getSiteUrl()}/contact`,
        }}
      />
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />

      <section className="section">
        <div className="container-wide">
          <p className="eyebrow">{pageExtra(page, "info_eyebrow")}</p>
          <h2 className="headline mt-3">{pageExtra(page, "info_heading")}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
              <p className="text-sm font-medium text-gold-deep">Phone numbers</p>
              <ul className="mt-4 space-y-3">
                {settings.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${formatPhoneForTel(phone)}`}
                      className="inline-flex items-center gap-2 text-base hover:text-gold-deep"
                    >
                      <PhoneAppIcon size={22} />
                      {phone}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
              <p className="text-sm font-medium text-gold-deep">Email and WhatsApp</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-2 break-all text-base hover:text-gold-deep"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-gold-deep" />
                    {settings.email}
                  </a>
                </li>
                <li>
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-base hover:text-gold-deep"
                  >
                    <WhatsAppAppIcon size={22} />
                    WhatsApp {settings.whatsapp_number}
                  </a>
                </li>
              </ul>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-6 w-full sm:w-auto">
                <WhatsAppAppIcon size={22} />
                Chat on WhatsApp
              </a>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-line bg-card p-5 sm:p-6">
            <p className="text-sm font-medium text-gold-deep">Social media</p>
            <div className="mt-4">
              <SocialLinks links={settings.social_links} tone="light" labeled />
            </div>
            <p className="mt-5 text-sm text-muted">{settings.business_hours || "10AM-6 PM"}</p>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-wide grid gap-8 lg:grid-cols-2">
          <OfficePanel
            label={HEAD_OFFICE_LABEL}
            address={settings.secondary_office_address}
            mapsUrl={settings.secondary_maps_url}
            embedUrl={settings.secondary_maps_embed_url}
            mapTitle="Faridabad head office map"
            mapCta="Open Faridabad map"
          />
          <OfficePanel
            label={SITE_OFFICE_LABEL}
            address={settings.primary_office_address}
            mapsUrl={settings.primary_maps_url}
            embedUrl={settings.primary_maps_embed_url}
            mapTitle="Greater Noida site office map"
            mapCta="Open Greater Noida map"
          />
        </div>
      </section>

      <section className="bg-black py-16 text-white">
        <div className="container-wide max-w-3xl">
            <div className="form-dark rounded-xl bg-black-raised p-5 sm:p-6 [&_span]:text-silver">
            <h2 className="text-2xl font-medium">{pageExtra(page, "form_heading")}</h2>
            <div className="mt-5">
              <GeneralEnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function OfficePanel({
  label,
  address,
  mapsUrl,
  embedUrl,
  mapTitle,
  mapCta,
}: {
  label: string;
  address: string;
  mapsUrl: string | null;
  embedUrl: string | null;
  mapTitle: string;
  mapCta: string;
}) {
  return (
    <div className="rounded-xl bg-card p-5 sm:p-6 md:p-8">
      <p className="eyebrow">{label}</p>
      <p className="mt-4 flex gap-2 leading-7">
        <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-deep" />
        <span>{address}</span>
      </p>
      <a
        href={isHttpUrl(mapsUrl) ? mapsUrl! : mapsSearchUrl(address)}
        className="mt-4 inline-block text-gold-deep"
        target="_blank"
        rel="noopener noreferrer"
      >
        {mapCta}
      </a>
      <iframe
        title={mapTitle}
        src={isHttpUrl(embedUrl) ? embedUrl! : mapsEmbedUrl(address)}
        className="mt-5 h-56 w-full rounded-xl border border-line"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
