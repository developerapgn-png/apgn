import { cacheLife, cacheTag } from "next/cache";
import { DEFAULT_SETTINGS, PAGE_SIZE } from "@/lib/constants";
import { displayPhones } from "@/lib/phones";
import { FALLBACK_LOCATIONS } from "@/lib/fallback-locations";
import { createPublicClient } from "@/lib/supabase/public";
import { parseGalleryCategories, parseOfficePhotos } from "@/lib/office-gallery";
import { DEFAULT_PAGES, mergePage, navItemsFromPages, type SitePage } from "@/lib/pages";
import type {
  BlogRecord,
  Category,
  LocationRecord,
  Market,
  ProjectRecord,
  PropertyRecord,
  PropertySearchParams,
  SiteSettings,
} from "@/lib/types";

const PROPERTY_SELECT = `
  *,
  markets ( slug, name, short_name ),
  property_categories ( slug, name ),
  locations ( slug, name, kind ),
  projects ( slug, name ),
  property_images ( id, url, public_id, alt, sort_order, is_cover )
`;

const PROJECT_SELECT = `
  *,
  markets ( slug, name, short_name ),
  locations ( slug, name ),
  project_images ( id, url, public_id, alt, sort_order )
`;

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");

  const supabase = createPublicClient();
  if (!supabase) return { ...DEFAULT_SETTINGS, phones: displayPhones(DEFAULT_SETTINGS.phones) };

  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (!data) return { ...DEFAULT_SETTINGS, phones: displayPhones(DEFAULT_SETTINGS.phones) };

  return {
    ...DEFAULT_SETTINGS,
    ...data,
    phones: displayPhones(data.phones?.length ? data.phones : DEFAULT_SETTINGS.phones),
    social_links: data.social_links || {},
  };
}

export async function getSitePages(): Promise<SitePage[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages");

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_PAGES;

  const { data } = await supabase.from("site_pages").select("*").order("nav_order");
  const stored = new Map(((data || []) as SitePage[]).map((page) => [page.slug, page]));
  return DEFAULT_PAGES.map((page) => mergePage(page.slug, stored.get(page.slug)));
}

export async function getSitePage(slug: string): Promise<SitePage> {
  const pages = await getSitePages();
  return pages.find((page) => page.slug === slug) || mergePage(slug);
}

export async function isDholeraEnabled() {
  const page = await getSitePage("dholera");
  return page.extras.public_enabled === "true";
}

export async function getNavItems() {
  const [items, dholeraEnabled] = await Promise.all([
    navItemsFromPages(await getSitePages()),
    isDholeraEnabled(),
  ]);
  return items.filter((item) => {
    if (item.href === "/projects") return false;
    if (!dholeraEnabled && item.href === "/dholera") return false;
    return true;
  });
}

async function hiddenDholeraMarketId() {
  if (await isDholeraEnabled()) return null;
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("markets").select("id").eq("slug", "dholera").maybeSingle();
  return data?.id || null;
}

export async function getMarkets(): Promise<Market[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("markets");
  const supabase = createPublicClient();
  const fallback = [
    {
      id: "yeida",
      slug: "yeida",
      name: "YEIDA / Greater Noida",
      short_name: "YEIDA",
      description: null,
      is_primary: true,
      sort_order: 1,
    },
    {
      id: "dholera",
      slug: "dholera",
      name: "Dholera",
      short_name: "Dholera",
      description: null,
      is_primary: false,
      sort_order: 2,
    },
  ];
  const markets = !supabase ? fallback : ((await supabase.from("markets").select("*").order("sort_order")).data || []);
  if (await isDholeraEnabled()) return markets;
  return markets.filter((market: Market) => market.slug !== "dholera");
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  const supabase = createPublicClient();
  if (!supabase) {
    return [
      { id: "residential-plots", slug: "residential-plots", name: "Residential plots", description: "Plotted residential land for home construction or long-term holding.", sort_order: 1 },
      { id: "commercial-plots", slug: "commercial-plots", name: "Commercial plots", description: "Commercial land for retail, office or mixed-use development.", sort_order: 2 },
      { id: "flats", slug: "flats", name: "Residential flats / apartments", description: "Apartments and flats with unit-level specifications.", sort_order: 3 },
      { id: "industrial-plots", slug: "industrial-plots", name: "Industrial plots", description: "Industrial land with usage and infrastructure details where supplied.", sort_order: 4 },
      { id: "agricultural-land", slug: "agricultural-land", name: "Agricultural land", description: "Agricultural land parcels with verified classification details where available.", sort_order: 5 },
    ];
  }
  const { data } = await supabase.from("property_categories").select("*").order("sort_order");
  return data || [];
}

export async function getLocations(marketSlug?: string): Promise<LocationRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("locations");
  const supabase = createPublicClient();
  const dholeraEnabled = await isDholeraEnabled();
  if (marketSlug === "dholera" && !dholeraEnabled) return [];

  if (!supabase) {
    return FALLBACK_LOCATIONS.filter(
      (location) =>
        (!marketSlug || location.markets?.slug === marketSlug) &&
        (dholeraEnabled || location.markets?.slug !== "dholera"),
    );
  }

  let query = supabase
    .from("locations")
    .select("*, markets ( slug, name, short_name )")
    .eq("is_published", true)
    .order("sort_order");

  if (marketSlug) {
    const { data: market } = await supabase.from("markets").select("id").eq("slug", marketSlug).maybeSingle();
    if (!market) return [];
    query = query.eq("market_id", market.id);
  }

  const { data } = await query;
  const locations = (data || []) as LocationRecord[];
  if (dholeraEnabled) return locations;
  return locations.filter((location) => location.markets?.slug !== "dholera");
}

export async function getLocationBySlug(marketSlug: string, slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("locations");
  const locations = await getLocations(marketSlug);
  return locations.find((location) => location.slug === slug) || null;
}

export async function searchProperties(params: PropertySearchParams) {
  const supabase = createPublicClient();
  const page = Math.max(1, Number(params.page || 1));
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  if (!supabase) {
    return { items: [] as PropertyRecord[], total: 0, page, pageSize: PAGE_SIZE };
  }

  let query = supabase
    .from("properties")
    .select(PROPERTY_SELECT, { count: "exact" })
    .eq("publish_status", "published");

  if (params.q) {
    const safeQuery = params.q.replace(/[%_,()]/g, " ").trim();
    if (safeQuery) {
      query = query.or(
        `title.ilike.%${safeQuery}%,short_description.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`,
      );
    }
  }
  const hiddenMarketId = await hiddenDholeraMarketId();
  if (params.market === "dholera" && hiddenMarketId) {
    return { items: [], total: 0, page, pageSize: PAGE_SIZE };
  }
  if (hiddenMarketId) query = query.neq("market_id", hiddenMarketId);

  if (params.market) {
    const { data: market } = await supabase.from("markets").select("id").eq("slug", params.market).maybeSingle();
    if (market) query = query.eq("market_id", market.id);
    else return { items: [], total: 0, page, pageSize: PAGE_SIZE };
  }
  if (params.category) {
    const { data: category } = await supabase
      .from("property_categories")
      .select("id")
      .eq("slug", params.category)
      .maybeSingle();
    if (category) query = query.eq("category_id", category.id);
    else return { items: [], total: 0, page, pageSize: PAGE_SIZE };
  }
  if (params.location) {
    let locationQuery = supabase.from("locations").select("id, market_id").eq("slug", params.location);
    if (params.market) {
      const { data: market } = await supabase.from("markets").select("id").eq("slug", params.market).maybeSingle();
      if (market) locationQuery = locationQuery.eq("market_id", market.id);
    }
    const { data: location } = await locationQuery.maybeSingle();
    if (location) query = query.eq("location_id", location.id);
    else return { items: [], total: 0, page, pageSize: PAGE_SIZE };
  }
  if (params.status) query = query.eq("property_status", params.status);
  if (params.minPrice) query = query.gte("price", Number(params.minPrice));
  if (params.maxPrice) query = query.lte("price", Number(params.maxPrice));
  if (params.minArea) query = query.gte("area_value", Number(params.minArea));
  if (params.maxArea) query = query.lte("area_value", Number(params.maxArea));

  switch (params.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false, nullsFirst: false });
      break;
    case "area_desc":
      query = query.order("area_value", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("featured", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data, count } = await query.range(from, to);
  return {
    items: (data || []) as PropertyRecord[],
    total: count || 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export async function getFeaturedProperties(marketSlug?: string, limit = 4) {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  const supabase = createPublicClient();
  if (!supabase) return [] as PropertyRecord[];

  let query = supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("publish_status", "published")
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (marketSlug === "dholera" && !(await isDholeraEnabled())) return [];
  const hiddenMarketId = await hiddenDholeraMarketId();
  if (hiddenMarketId) query = query.neq("market_id", hiddenMarketId);

  if (marketSlug) {
    const { data: market } = await supabase.from("markets").select("id").eq("slug", marketSlug).maybeSingle();
    if (!market) return [];
    query = query.eq("market_id", market.id);
  }

  const { data } = await query;
  return (data || []) as PropertyRecord[];
}

export async function getPublishedProperties(marketSlug?: string, limit = 12) {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  const supabase = createPublicClient();
  if (!supabase) return [] as PropertyRecord[];

  let query = supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("publish_status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (marketSlug === "dholera" && !(await isDholeraEnabled())) return [];
  const hiddenMarketId = await hiddenDholeraMarketId();
  if (hiddenMarketId) query = query.neq("market_id", hiddenMarketId);

  if (marketSlug) {
    const { data: market } = await supabase.from("markets").select("id").eq("slug", marketSlug).maybeSingle();
    if (!market) return [];
    query = query.eq("market_id", market.id);
  }

  const { data } = await query;
  return (data || []) as PropertyRecord[];
}

export async function getPropertiesForProject(projectId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  const supabase = createPublicClient();
  if (!supabase) return [] as PropertyRecord[];
  const { data } = await supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("publish_status", "published")
    .eq("project_id", projectId)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  return (data || []) as PropertyRecord[];
}

export async function getPublishedPropertiesBySlugs(slugs: string[]) {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  const unique = [...new Set(slugs.map((slug) => slug.trim()).filter(Boolean))].slice(0, 24);
  if (!unique.length) return [] as PropertyRecord[];
  const supabase = createPublicClient();
  if (!supabase) return [] as PropertyRecord[];
  const { data } = await supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("publish_status", "published")
    .in("slug", unique);
  const hiddenMarketId = await hiddenDholeraMarketId();
  const items = ((data || []) as PropertyRecord[]).filter((property) => {
    if (hiddenMarketId && property.market_id === hiddenMarketId) return false;
    return true;
  });
  return unique
    .map((slug) => items.find((property) => property.slug === slug))
    .filter((property): property is PropertyRecord => Boolean(property));
}

export async function getPropertyBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();
  const property = (data as PropertyRecord | null) || null;
  if (property?.markets?.slug === "dholera" && !(await isDholeraEnabled())) return null;
  return property;
}

export async function getSimilarProperties(property: PropertyRecord, limit = 3) {
  const result = await searchProperties({
    market: property.markets?.slug,
    category: property.property_categories?.slug,
    page: "1",
  });
  return result.items.filter((item) => item.id !== property.id).slice(0, limit);
}

export async function getProjects(marketSlug?: string, featuredOnly = false) {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  const supabase = createPublicClient();
  if (!supabase) return [] as ProjectRecord[];

  let query = supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("publish_status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (featuredOnly) query = query.eq("featured", true);
  if (marketSlug === "dholera" && !(await isDholeraEnabled())) return [];
  const hiddenMarketId = await hiddenDholeraMarketId();
  if (hiddenMarketId) query = query.neq("market_id", hiddenMarketId);
  if (marketSlug) {
    const { data: market } = await supabase.from("markets").select("id").eq("slug", marketSlug).maybeSingle();
    if (!market) return [];
    query = query.eq("market_id", market.id);
  }

  const { data } = await query;
  return (data || []) as ProjectRecord[];
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();
  const project = (data as ProjectRecord | null) || null;
  if (project?.markets?.slug === "dholera" && !(await isDholeraEnabled())) return null;
  return project;
}

export async function getBlogs(limit?: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs");
  const supabase = createPublicClient();
  if (!supabase) return [] as BlogRecord[];
  const query = supabase
    .from("blogs")
    .select("*, blog_categories ( slug, name ), markets ( slug, name )")
    .eq("publish_status", "published")
    .order("published_at", { ascending: false });
  const { data } = await query;
  const posts = (data || []) as BlogRecord[];
  const visible = (await isDholeraEnabled())
    ? posts
    : posts.filter((post) => post.markets?.slug !== "dholera" && !/dholera/i.test(`${post.slug} ${post.title}`));
  return limit ? visible.slice(0, limit) : visible;
}

export async function getBlogBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("blogs");
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("blogs")
    .select("*, blog_categories ( slug, name ), markets ( slug, name )")
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();
  const post = (data as BlogRecord | null) || null;
  if (!post) return null;
  if (!(await isDholeraEnabled()) && (post.markets?.slug === "dholera" || /dholera/i.test(`${post.slug} ${post.title}`))) {
    return null;
  }
  return post;
}

export async function getPublishedPropertySlugs() {
  const properties = await getPublishedProperties(undefined, 200);
  return properties.map((item) => ({ slug: item.slug, updated_at: item.updated_at }));
}

export async function getPublishedProjectSlugs() {
  const projects = await getProjects();
  return projects.map((item) => ({ slug: item.slug, updated_at: item.updated_at }));
}

export async function getPublishedBlogSlugs() {
  const posts = await getBlogs();
  return posts.map((item) => ({ slug: item.slug, updated_at: item.updated_at }));
}

export type GalleryItem = {
  id: string;
  url: string;
  alt: string;
  title: string;
  href: string | null;
  kind: "office" | "project";
  categoryId: string | null;
  categoryName: string | null;
};

export async function getGalleryItems(): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages");
  cacheTag("projects");

  const [page, projects] = await Promise.all([getSitePage("gallery"), getProjects()]);
  const categories = parseGalleryCategories(page.extras.gallery_categories);
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]));
  const items: GalleryItem[] = parseOfficePhotos(page.extras.office_photos).map((photo) => {
    const categoryName = photo.category_id ? categoryNameById.get(photo.category_id) || null : null;
    return {
      id: `office-${photo.id}`,
      url: photo.url,
      alt: photo.alt,
      title: photo.title,
      href: null,
      kind: "office",
      categoryId: categoryName ? photo.category_id : null,
      categoryName,
    };
  });

  for (const project of projects) {
    const images = [...(project.project_images || [])].sort((a, b) => a.sort_order - b.sort_order);
    if (project.cover_image_url && !images.some((image) => image.url === project.cover_image_url)) {
      items.push({
        id: `project-cover-${project.id}`,
        url: project.cover_image_url,
        alt: project.name,
        title: project.name,
        href: `/projects/${project.slug}`,
        kind: "project",
        categoryId: "__projects",
        categoryName: "Projects",
      });
    }
    for (const image of images) {
      items.push({
        id: `project-${image.id}`,
        url: image.url,
        alt: image.alt || project.name,
        title: project.name,
        href: `/projects/${project.slug}`,
        kind: "project",
        categoryId: "__projects",
        categoryName: "Projects",
      });
    }
  }

  return items;
}

export function coverImage(property: PropertyRecord) {
  const images = [...(property.property_images || [])].sort((a, b) => a.sort_order - b.sort_order);
  return images.find((image) => image.is_cover) || images[0] || null;
}
