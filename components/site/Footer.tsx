import Image from "next/image";
import Link from "next/link";
import { Clock3, Mail, MapPin } from "lucide-react";
import { PhoneAppIcon, WhatsAppAppIcon } from "@/components/site/BrandIcons";
import { DIRECTOR_NAME, ESTABLISHED_YEAR, HEAD_OFFICE_LABEL, SITE_OFFICE_LABEL, YAMUNA_EXPRESSWAY_SINCE } from "@/lib/company";
import SocialLinks from "@/components/site/SocialLinks";
import { formatPhoneForTel } from "@/lib/format";
import { SERVICE_LINKS } from "@/lib/navigation";
import { mapsSearchUrl } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

const PAGE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Buy Property" },
  { href: "/yeida", label: "YEIDA" },
  { href: "/about", label: "About Us" },
  { href: "/site-maps", label: "Site Maps" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
  { href: "/compare", label: "Compare properties" },
] as const;

export default function Footer({
  settings,
  navItems,
  dholeraEnabled = false,
}: {
  settings: SiteSettings;
  navItems: { href: string; label: string }[];
  dholeraEnabled?: boolean;
}) {
  const wa = whatsappUrl(settings.whatsapp_number, defaultWhatsAppMessage(settings.business_name));
  const hours = settings.business_hours || "10AM-6 PM";
  const pageLinks = PAGE_LINKS.map((item) => ({
    href: item.href,
    label: navItems.find((nav) => nav.href === item.href)?.label || item.label,
  }));
  const marketLinks = [
    { href: "/yeida", label: "YEIDA / Greater Noida" },
    { href: "/yeida-plots", label: "YEIDA plots" },
    { href: "/greater-noida-property", label: "Greater Noida property" },
    ...(dholeraEnabled ? [{ href: "/dholera", label: "Dholera" }] : []),
  ];

  return (
    <footer className="mt-auto bg-black pb-[calc(5.75rem+env(safe-area-inset-bottom))] text-white xl:pb-28">
      <div className="border-t border-white/10">
        <div className="container-wide py-12 lg:py-14">
          <div className="flex flex-col gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <Link href="/" className="inline-flex min-w-0 items-center gap-3" aria-label="Anupam Properties home">
                <Image
                  src="/brand-logo-white.png"
                  alt="Anupam Properties"
                  width={108}
                  height={72}
                  className="h-12 w-auto shrink-0 object-contain sm:h-16"
                />
                <span className="min-w-0">
                  <span className="brand-wordmark block text-[1.15rem] leading-none sm:text-[1.35rem]">Anupam Properties</span>
                  <span className="mt-1 block text-sm text-silver">{settings.tagline}</span>
                </span>
              </Link>
              <p className="mt-5 text-base leading-8 text-[#e4ddd0]">
                Anupam Properties is directed by {DIRECTOR_NAME}. The firm has worked in real estate
                since {ESTABLISHED_YEAR} and in Yamuna Expressway since {YAMUNA_EXPRESSWAY_SINCE}. The
                team helps buyers and sellers with YEIDA plots, Yamuna Expressway locations and Greater
                Noida property
                {dholeraEnabled ? ", and also covers Dholera" : ""}. Call or WhatsApp to discuss a
                published listing, arrange a site visit, or share a buying or selling requirement.
              </p>
              {settings.footer_text ? (
                <p className="mt-3 text-base leading-8 text-[#e4ddd0]">{settings.footer_text}</p>
              ) : null}
              <div className="mt-6">
                <SocialLinks links={settings.social_links} branded>
                  <li>
                    <a
                      href={`tel:${formatPhoneForTel(settings.phones[0] || settings.whatsapp_number)}`}
                      aria-label="Call now"
                      className="inline-flex"
                    >
                      <PhoneAppIcon size={36} />
                    </a>
                  </li>
                  <li>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      className="inline-flex"
                    >
                      <WhatsAppAppIcon size={36} />
                    </a>
                  </li>
                </SocialLinks>
              </div>
            </div>
            <div className="flex w-full justify-end lg:w-auto lg:shrink-0">
              <Link href="/contact" className="btn btn-gold enquire-shine">
                Enquire Now
              </Link>
            </div>
          </div>

          <div className="grid gap-10 py-10 sm:grid-cols-2 xl:grid-cols-4">
            <nav aria-labelledby="footer-pages-heading">
              <h2 id="footer-pages-heading" className="text-sm font-semibold tracking-wide text-gold">
                Pages
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {pageLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-[#d5d0c6] hover:text-gold">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-services-heading">
              <h2 id="footer-services-heading" className="text-sm font-semibold tracking-wide text-gold">
                Services
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SERVICE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-[#d5d0c6] hover:text-gold">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-markets-heading">
              <h2 id="footer-markets-heading" className="text-sm font-semibold tracking-wide text-gold">
                Markets
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {marketLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-[#d5d0c6] hover:text-gold">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="text-sm font-semibold tracking-wide text-gold">Contact</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#d5d0c6]">
                {settings.phones.map((phone) => (
                  <li key={phone}>
                    <a href={`tel:${formatPhoneForTel(phone)}`} className="inline-flex items-center gap-2 hover:text-gold">
                      <PhoneAppIcon size={20} />
                      {phone}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 break-all hover:text-gold">
                    <Mail className="h-4 w-4 shrink-0 text-gold" />
                    {settings.email}
                  </a>
                </li>
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold">
                    <WhatsAppAppIcon size={20} />
                    WhatsApp {settings.whatsapp_number}
                  </a>
                </li>
                <li className="inline-flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-gold" />
                  <span>
                    Office hours: <span className="text-white">{hours}</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <OfficeBlock
              label={HEAD_OFFICE_LABEL}
              address={settings.secondary_office_address}
              mapsUrl={settings.secondary_maps_url}
              mapCta="Open Faridabad map"
            />
            <OfficeBlock
              label={SITE_OFFICE_LABEL}
              address={settings.primary_office_address}
              mapsUrl={settings.primary_maps_url}
              mapCta="Open Greater Noida map"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-wide flex flex-col gap-3 py-5 text-xs text-silver sm:flex-row sm:items-center sm:justify-between xl:pr-44">
          <div className="space-y-1">
            <p>© {settings.business_name}. All rights reserved.</p>
            <p>
              Developed by{" "}
              <a
                href="https://vlptechnology.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:text-gold-bright"
              >
                VLP Technology Noida
              </a>
            </p>
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy" className="hover:text-gold">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gold">
              Terms and Conditions
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function OfficeBlock({
  label,
  address,
  mapsUrl,
  mapCta,
}: {
  label: string;
  address: string;
  mapsUrl: string | null;
  mapCta: string;
}) {
  return (
    <address className="rounded-xl border border-white/10 bg-black-raised p-5 not-italic">
      <p className="text-sm font-semibold text-gold">{label}</p>
      <p className="mt-3 flex gap-2 text-sm leading-6 text-[#d5d0c6]">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <span>{address}</span>
      </p>
      <a
        href={isHttpUrl(mapsUrl) ? mapsUrl! : mapsSearchUrl(address)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block text-sm text-gold hover:text-gold-bright"
      >
        {mapCta}
      </a>
    </address>
  );
}
