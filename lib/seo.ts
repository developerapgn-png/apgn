import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { storedCopy } from "@/lib/seo-copy";

export function absoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${path}`;
}

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  index?: boolean;
  type?: "website" | "article";
}): Metadata {
  const url = `${getSiteUrl()}${input.path === "/" ? "" : input.path}` || getSiteUrl();
  const image = absoluteUrl(input.image || "/brand-logo-white.png");
  const title = storedCopy(input.title);
  const description = storedCopy(input.description);
  const index = input.index !== false;

  return {
    title,
    description,
    applicationName: DEFAULT_SETTINGS.business_name,
    authors: [{ name: DEFAULT_SETTINGS.business_name, url: getSiteUrl() }],
    creator: DEFAULT_SETTINGS.business_name,
    publisher: DEFAULT_SETTINGS.business_name,
    category: "Real estate",
    alternates: { canonical: input.path === "/" ? getSiteUrl() : url },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: input.path === "/" ? getSiteUrl() : url,
      siteName: DEFAULT_SETTINGS.business_name,
      images: [{ url: image, alt: title }],
      locale: "en_IN",
      type: input.type || "website",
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

export function mapsEmbedUrl(query: string, zoom = 12) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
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

export function itemListJsonLd(
  name: string,
  items: { name: string; path: string }[],
) {
  const site = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: `${site}${item.path}`,
    })),
  };
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
