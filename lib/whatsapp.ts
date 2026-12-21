import { formatWhatsAppNumber } from "@/lib/format";

export function whatsappUrl(phone: string, message: string) {
  const number = formatWhatsAppNumber(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function defaultWhatsAppMessage(businessName: string) {
  return `Hello ${businessName}, I would like to enquire about a property.`;
}

export function propertyWhatsAppMessage(input: {
  title: string;
  location?: string | null;
  category?: string | null;
  market?: string | null;
  url: string;
}) {
  const lines = [
    `Hello, I am interested in this property:`,
    input.title,
    input.location ? `Location: ${input.location}` : null,
    input.category ? `Category: ${input.category}` : null,
    input.market ? `Market: ${input.market}` : null,
    input.url,
  ].filter(Boolean);
  return lines.join("\n");
}
