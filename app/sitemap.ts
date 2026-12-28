import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import {
  getCategories,
  getLocations,
  getPublishedBlogSlugs,
  getPublishedProjectSlugs,
  getPublishedPropertySlugs,
  isDholeraEnabled,
} from "@/lib/queries";
import { getPublicSiteMapTree } from "@/lib/site-maps";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl();
  const [properties, projects, blogs, yeidaLocations, categories, dholeraEnabled, siteMaps] = await Promise.all([
    getPublishedPropertySlugs(),
    getPublishedProjectSlugs(),
    getPublishedBlogSlugs(),
    getLocations("yeida"),
    getCategories(),
    isDholeraEnabled(),
    getPublicSiteMapTree(),
  ]);

  const staticPaths = [
    "",
    "/properties",
    "/sell",
    "/consultation",
    "/yeida",
    "/about",
    "/yeida-plots",
    "/greater-noida-property",
    ...(dholeraEnabled ? ["/dholera", "/dholera/properties", "/dholera/projects"] : []),
    "/projects",
    "/site-maps",
    "/gallery",
    "/blog",
    "/contact",
    "/privacy",
    "/terms",
    ...categories.map((category) => `/yeida/${category.slug}`),
    ...yeidaLocations
      .filter((location) => location.kind !== "state")
      .map((location) => `/yeida/${location.slug}`),
  ];

  return [
    ...staticPaths.map((path) => ({
      url: `${site}${path || "/"}`,
      changeFrequency: "weekly" as const,
      priority:
        path === ""
          ? 1
          : path === "/properties" || path === "/yeida-plots" || path === "/greater-noida-property" || path === "/yeida"
            ? 0.9
            : 0.7,
    })),
    ...properties.map((item) => ({
      url: `${site}/properties/${item.slug}`,
      lastModified: item.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...projects.map((item) => ({
      url: `${site}/projects/${item.slug}`,
      lastModified: item.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...blogs.map((item) => ({
      url: `${site}/blog/${item.slug}`,
      lastModified: item.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...siteMaps.flatMap((item) => [
      ...(item.children.length
        ? [
            {
              url: `${site}/site-maps/${item.slug}`,
              changeFrequency: "weekly" as const,
              priority: 0.6,
            },
          ]
        : []),
      ...item.children.map((child) => ({
        url: `${site}/site-maps/${item.slug}/${child.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.55,
      })),
    ]),
  ];
}
