import { Mail, MapPin, Phone } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import PageHero from "@/components/site/PageHero";
import SocialLinks from "@/components/site/SocialLinks";
import { formatPhoneForTel } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { pageExtra } from "@/lib/pages";
import { getSitePage, getSiteSettings } from "@/lib/queries";
import { mapsSearchUrl, pageMetadata } from "@/lib/seo";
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
      <PageHero
        eyebrow={page.eyebrow || undefined}
        title={page.title}
        description={page.description || undefined}
        image={page.hero_image_url || MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: page.nav_label || page.name }]}
      />

      <section className="section">
        <div className="container-wide grid gap-8 lg:grid-cols-2">
          <OfficePanel
            label={settings.primary_office_label}
            address={settings.primary_office_address}
            mapsUrl={settings.primary_maps_url}
            embedUrl={settings.primary_maps_embed_url}
            mapTitle="Greater Noida office map"
            mapCta="Open Greater Noida map"
          />
          <OfficePanel
            label={settings.secondary_office_label}
            address={settings.secondary_office_address}
            mapsUrl={settings.secondary_maps_url}
            embedUrl={settings.secondary_maps_embed_url}
            mapTitle="Faridabad office map"
            mapCta="Open Faridabad map"
          />
        </div>
      </section>

      <section className="bg-black py-16 text-white">
        <div className="container-wide grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-gold">{pageExtra(page, "info_eyebrow")}</p>
            <h2 className="headline mt-3">{pageExtra(page, "info_heading")}</h2>
            <ul className="mt-8 space-y-3">
              {settings.phones.map((phone) => (
                <li key={phone}>
                  <a href={`tel:${formatPhoneForTel(phone)}`} className="inline-flex items-center gap-2 hover:text-gold">
                    <Phone className="h-4 w-4 text-gold" />
                    {phone}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 hover:text-gold">
                  <Mail className="h-4 w-4 text-gold" />
                  {settings.email}
                </a>
              </li>
            </ul>
            {settings.business_hours ? (
              <p className="mt-6 text-sm text-silver">{settings.business_hours}</p>
            ) : (
              <p className="mt-6 text-sm text-silver">Office hours will be published once confirmed.</p>
            )}
            <div className="mt-6">
              <SocialLinks links={settings.social_links} />
            </div>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-8">
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
          <div className="form-dark bg-[#141414] p-6 [&_span]:text-silver">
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
    <div className="bg-card p-6 md:p-8">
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
      {isHttpUrl(embedUrl) ? (
        <iframe title={mapTitle} src={embedUrl!} className="mt-5 h-56 w-full border border-line" loading="lazy" />
      ) : null}
    </div>
  );
}
