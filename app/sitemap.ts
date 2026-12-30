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

function entry(
  site: string,
  path: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly",
  lastModified?: string | Date | null,
): MetadataRoute.Sitemap[number] {
  return {
    url: `${site}${path || "/"}`,
    changeFrequency,
    priority,
    ...(lastModified ? { lastModified } : {}),
  };
}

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

  const core = [
    entry(site, "/", 1),
    entry(site, "/properties", 0.9),
    entry(site, "/yeida", 0.9),
    entry(site, "/yeida-plots", 0.9),
    entry(site, "/greater-noida-property", 0.9),
    entry(site, "/sell", 0.8),
    entry(site, "/consultation", 0.7),
    entry(site, "/about", 0.7),
    entry(site, "/projects", 0.7),
    entry(site, "/site-maps", 0.7),
    entry(site, "/gallery", 0.7),
    entry(site, "/blog", 0.7),
    entry(site, "/contact", 0.8),
    entry(site, "/privacy", 0.3, "yearly"),
    entry(site, "/terms", 0.3, "yearly"),
    ...(dholeraEnabled
      ? [entry(site, "/dholera", 0.8), entry(site, "/dholera/properties", 0.7), entry(site, "/dholera/projects", 0.7)]
      : []),
  ];

  return [
    ...core,
    ...categories.map((category) => entry(site, `/yeida/${category.slug}`, 0.7)),
    ...yeidaLocations
      .filter((location) => location.kind !== "state")
      .map((location) => entry(site, `/yeida/${location.slug}`, 0.7)),
    ...properties.map((item) => entry(site, `/properties/${item.slug}`, 0.8, "weekly", item.updated_at)),
    ...projects.map((item) => entry(site, `/projects/${item.slug}`, 0.7, "weekly", item.updated_at)),
    ...blogs.map((item) => entry(site, `/blog/${item.slug}`, 0.6, "monthly", item.updated_at)),
    ...siteMaps.map((item) => entry(site, `/site-maps/${item.slug}`, 0.6)),
  ];
}
