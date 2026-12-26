import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import SocialLinks from "@/components/site/SocialLinks";
import { formatPhoneForTel } from "@/lib/format";
import { buildPublicNav } from "@/lib/navigation";
import { mapsSearchUrl } from "@/lib/seo";
import { isHttpUrl } from "@/lib/social";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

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

  return (
    <footer className="mt-auto bg-black pb-28 text-white lg:pb-24">
      <div className="border-y border-white/10">
        <div className="container-wide grid gap-10 py-14 lg:grid-cols-[1.3fr_0.7fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/brand-logo-white.png"
                alt="Anupam Properties"
                width={108}
                height={72}
                className="h-16 w-auto shrink-0 object-contain"
              />
              <div>
                <p className="brand-wordmark text-[1.35rem] leading-none">Anupam Properties</p>
                <p className="mt-1 text-sm text-silver">{settings.tagline}</p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#d5d0c6]">
              Established {settings.established_year}. Buy or sell property in YEIDA, Yamuna
              Expressway and Greater Noida{dholeraEnabled ? " and Dholera" : ""}. Call or WhatsApp for a callback.
            </p>
            {settings.footer_text ? (
              <p className="mt-3 max-w-md text-sm leading-7 text-[#d5d0c6]">{settings.footer_text}</p>
            ) : null}
            <div className="mt-6">
              <SocialLinks links={settings.social_links} branded />
            </div>
          </div>

          <div>
            <p className="eyebrow text-gold">Navigate</p>
            <ul className="mt-4 space-y-2 text-sm">
              {buildPublicNav(navItems).flatMap((item) =>
                item.children?.length
                  ? item.children.map((child) => (
                      <li key={child.href}>
                        <Link href={child.href} className="hover:text-gold">
                          {child.label}
                        </Link>
                      </li>
                    ))
                  : [
                      <li key={item.href}>
                        <Link href={item.href} className="hover:text-gold">
                          {item.label}
                        </Link>
                      </li>,
                    ],
              )}
              <li>
                <Link href="/compare" className="hover:text-gold">
                  Compare properties
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-gold">Markets and contact</p>
            <ul className="mt-4 space-y-3 text-sm text-[#d5d0c6]">
              <li>
                <Link href="/yeida" className="hover:text-gold">
                  YEIDA / Greater Noida
                </Link>
              </li>
              <li>
                <Link href="/yeida-plots" className="hover:text-gold">
                  YEIDA plots
                </Link>
              </li>
              <li>
                <Link href="/greater-noida-property" className="hover:text-gold">
                  Greater Noida property
                </Link>
              </li>
              {dholeraEnabled ? (
                <li>
                  <Link href="/dholera" className="hover:text-gold">
                    Dholera
                  </Link>
                </li>
              ) : null}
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
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold">
                  <WhatsAppIcon className="h-4 w-4 text-gold" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <div>
              <p className="eyebrow text-gold">{settings.primary_office_label}</p>
              <p className="mt-3 flex gap-2 text-sm leading-6 text-[#d5d0c6]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{settings.primary_office_address}</span>
              </p>
              <a
                href={isHttpUrl(settings.primary_maps_url) ? settings.primary_maps_url! : mapsSearchUrl(settings.primary_office_address)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-gold hover:text-gold-bright"
              >
                Open Greater Noida map
              </a>
            </div>
            <div>
              <p className="eyebrow text-gold">{settings.secondary_office_label}</p>
              <p className="mt-3 flex gap-2 text-sm leading-6 text-[#d5d0c6]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{settings.secondary_office_address}</span>
              </p>
              <a
                href={isHttpUrl(settings.secondary_maps_url) ? settings.secondary_maps_url! : mapsSearchUrl(settings.secondary_office_address)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-gold hover:text-gold-bright"
              >
                Open Faridabad map
              </a>
            </div>
            {settings.business_hours ? (
              <p className="text-sm text-silver">{settings.business_hours}</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="container-wide flex flex-col gap-2 py-5 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
        <p>© {settings.business_name}. All rights reserved.</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/privacy" className="hover:text-gold">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-gold">
            Terms and Conditions
          </Link>
        </p>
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
    </footer>
  );
}
