import { Suspense } from "react";
import BackToTop from "@/components/site/BackToTop";
import CompareTray from "@/components/site/CompareTray";
import Footer from "@/components/site/Footer";
import SiteHeader from "@/components/site/SiteHeader";
import JsonLd from "@/components/site/JsonLd";
import MobileContactBar from "@/components/site/MobileContactBar";
import ScrollToTop from "@/components/site/ScrollToTop";
import SiteLoader from "@/components/site/SiteLoader";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { getNavItems, getSiteSettings, isDholeraEnabled } from "@/lib/queries";
import { DIRECTOR_NAME, HEAD_OFFICE_LABEL, SITE_OFFICE_LABEL } from "@/lib/company";
import { getSiteUrl } from "@/lib/env";
import { configuredSocialLinks } from "@/lib/social";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, navItems, dholeraEnabled] = await Promise.all([
    getSiteSettings(),
    getNavItems(),
    isDholeraEnabled(),
  ]);
  const socialUrls = configuredSocialLinks(settings.social_links).map((item) => item.url);

  return (
    <>
      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
      <SiteLoader />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          name: settings.business_name,
          url: getSiteUrl(),
          "@id": `${getSiteUrl()}#business`,
          logo: `${getSiteUrl()}/icon-512.png`,
          image: [`${getSiteUrl()}/icon-512.png`, `${getSiteUrl()}/brand-logo-white.png`],
          email: settings.email,
          telephone: settings.phones[0] || settings.whatsapp_number,
          foundingDate: String(settings.established_year),
          founder: {
            "@type": "Person",
            name: DIRECTOR_NAME,
            jobTitle: "Director",
          },
          currenciesAccepted: "INR",
          openingHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            opens: "10:00",
            closes: "18:00",
          },
          contactPoint: settings.phones.map((phone) => ({
            "@type": "ContactPoint",
            telephone: phone,
            contactType: "sales",
            areaServed: "IN",
            availableLanguage: ["en", "hi"],
          })),
          areaServed: [
            "YEIDA",
            "Greater Noida",
            "Yamuna Expressway",
            "Jewar",
            "Noida",
          ],
          knowsAbout: [
            "YEIDA plots",
            "Greater Noida property",
            "Yamuna Expressway real estate",
          ],
          ...(socialUrls.length ? { sameAs: socialUrls } : {}),
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.primary_office_address,
            addressLocality: "Greater Noida",
            addressRegion: "Uttar Pradesh",
            postalCode: "201308",
            addressCountry: "IN",
          },
          location: [
            {
              "@type": "Place",
              name: SITE_OFFICE_LABEL,
              address: {
                "@type": "PostalAddress",
                streetAddress: settings.primary_office_address,
                addressLocality: "Greater Noida",
                addressRegion: "Uttar Pradesh",
                postalCode: "201308",
                addressCountry: "IN",
              },
            },
            {
              "@type": "Place",
              name: HEAD_OFFICE_LABEL,
              address: {
                "@type": "PostalAddress",
                streetAddress: settings.secondary_office_address,
                addressLocality: "Faridabad",
                addressRegion: "Haryana",
                addressCountry: "IN",
              },
            },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${getSiteUrl()}#website`,
          name: settings.business_name,
          url: getSiteUrl(),
          inLanguage: "en-IN",
          publisher: { "@id": `${getSiteUrl()}#business` },
          potentialAction: {
            "@type": "SearchAction",
            target: `${getSiteUrl()}/properties?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <Suspense fallback={<div className="h-20 bg-black" />}>
        <SiteHeader settings={settings} navItems={navItems} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer settings={settings} navItems={navItems} dholeraEnabled={dholeraEnabled} />
      <CompareTray />
      <BackToTop />
      <WhatsAppButton settings={settings} />
      <MobileContactBar settings={settings} />
    </>
  );
}
