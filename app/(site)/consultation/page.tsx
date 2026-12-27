import { Mail, Phone } from "lucide-react";
import { GeneralEnquiryForm } from "@/components/forms/EnquiryForms";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import PageHero from "@/components/site/PageHero";
import { formatPhoneForTel } from "@/lib/format";
import { MEDIA } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

export const metadata = pageMetadata({
  title: "Real Estate Consultation in Greater Noida | Anupam Properties",
  description:
    "Share a YEIDA, Yamuna Expressway or Greater Noida buy or sell requirement with Anupam Properties. The Greater Noida team will review the details and contact you.",
  path: "/consultation",
});

export default async function ConsultationPage() {
  const settings = await getSiteSettings();
  const wa = whatsappUrl(settings.whatsapp_number, defaultWhatsAppMessage(settings.business_name));

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Real Estate Consultation"
        description="Share whether you want to buy or sell, the location and your budget. The team will review the requirement and contact you."
        image={MEDIA.contact}
        crumbs={[{ href: "/", label: "Home" }, { label: "Real Estate Consultation" }]}
      />
      <section className="container-wide grid gap-10 py-12 lg:grid-cols-[0.85fr_1.15fr] lg:py-16">
        <div>
          <p className="eyebrow">Consultation</p>
          <h2 className="headline mt-3">Talk through the requirement before you decide.</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Use this page for a buy or sell discussion. Include the location, property type and any
            verified details you already have. The team will follow up using the published contact
            numbers.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {settings.phones.map((phone) => (
              <li key={phone}>
                <a href={`tel:${formatPhoneForTel(phone)}`} className="inline-flex items-center gap-2 hover:text-gold-deep">
                  <Phone className="h-4 w-4 text-gold-deep" />
                  {phone}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 hover:text-gold-deep">
                <Mail className="h-4 w-4 text-gold-deep" />
                {settings.email}
              </a>
            </li>
          </ul>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-8">
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
        <div className="rounded-xl border border-line bg-white p-6 md:p-8">
          <h2 className="text-2xl font-medium">Send a consultation request</h2>
          <p className="mt-2 text-sm text-muted">The team will respond using the published contact details.</p>
          <div className="mt-5">
            <GeneralEnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
