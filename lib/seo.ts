import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { storedCopy } from "@/lib/seo-copy";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  index?: boolean;
}): Metadata {
  const url = `${getSiteUrl()}${input.path === "/" ? "" : input.path}` || getSiteUrl();
  const image = input.image || "/brand-logo-white.png";
  const title = storedCopy(input.title);
  const description = storedCopy(input.description);

  return {
    title,
    description,
    alternates: { canonical: input.path === "/" ? getSiteUrl() : url },
    robots: input.index === false ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: input.path === "/" ? getSiteUrl() : url,
      siteName: DEFAULT_SETTINGS.business_name,
      images: [{ url: image }],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function mapsSearchUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function mapsEmbedUrl(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=12&output=embed`;
}

export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  const site = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: `${site}${item.path === "/" ? "" : item.path}` } : {}),
    })),
  };
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
