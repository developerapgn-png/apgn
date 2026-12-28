import { WhatsAppAppIcon } from "@/components/site/BrandIcons";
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
      className="whatsapp-fab fixed right-3 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-50 hidden items-center justify-center rounded-[22%] border-0 bg-transparent p-0 shadow-none transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold sm:right-6 sm:bottom-6 xl:inline-flex"
    >
      <WhatsAppAppIcon size={56} />
    </a>
  );
}
