export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function formatListNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function formatPhoneForTel(phone: string) {
  const digits = digitsOnly(phone);
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return phone.startsWith("+") ? phone : `+${digits}`;
}

export function formatWhatsAppNumber(phone: string) {
  return digitsOnly(formatPhoneForTel(phone));
}

export function formatPrice(
  price: number | null,
  priceOnRequest: boolean,
  priceVisible: boolean,
) {
  if (priceOnRequest || !priceVisible || price == null) {
    return "Price on request";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatArea(value: number | null, unit: string | null) {
  if (value == null) return null;
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function statusLabel(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
