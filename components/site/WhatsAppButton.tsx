import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { defaultWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

export default function WhatsAppButton({
  settings,
  message,
}: {
  settings: SiteSettings;
  message?: string;
}) {
  const href = whatsappUrl(
    settings.whatsapp_number,
    message || defaultWhatsAppMessage(settings.business_name),
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Anupam Properties on WhatsApp"
      className="whatsapp-fab fixed right-3 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-50 hidden h-14 w-14 items-center justify-center rounded-full border border-gold/70 bg-[#128c7e] text-white shadow-none transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold lg:inline-flex sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
