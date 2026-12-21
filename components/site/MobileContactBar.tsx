import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { formatPhoneForTel } from "@/lib/format";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

export default function MobileContactBar({ settings }: { settings: SiteSettings }) {
  const phone = formatPhoneForTel(settings.phones[0] || settings.whatsapp_number);
  const whatsappHref = whatsappUrl(
    settings.whatsapp_number,
    defaultWhatsAppMessage(settings.business_name),
  );

  return (
    <div className="contact-bar fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <a
        href={`tel:${phone}`}
        className="contact-call inline-flex items-center justify-center px-3"
      >
        <Phone className="h-4 w-4" />
        Call now
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="contact-whatsapp inline-flex items-center justify-center px-3"
      >
        <WhatsAppIcon className="h-4 w-4" />
        WhatsApp
      </a>
    </div>
  );
}
