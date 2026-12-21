export type MarketSlug = "yeida" | "dholera";
export type PublishStatus = "draft" | "published";
export type PropertyStatus = "available" | "upcoming" | "reserved" | "sold";
export type EnquiryStatus = "new" | "contacted" | "interested" | "follow_up" | "closed";
export type EnquiryKind = "property" | "general" | "seller";
export type LocationKind = "state" | "city" | "sector" | "locality";

export type SiteSettings = {
  business_name: string;
  tagline: string;
  logo_url: string;
  email: string;
  whatsapp_number: string;
  phones: string[];
  primary_office_label: string;
  primary_office_address: string;
  secondary_office_label: string;
  secondary_office_address: string;
  primary_maps_url: string | null;
  secondary_maps_url: string | null;
  primary_maps_embed_url: string | null;
  secondary_maps_embed_url: string | null;
  social_links: Record<string, string>;
  business_hours: string | null;
  footer_text: string | null;
  established_year: number;
};

export type Market = {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  description: string | null;
  is_primary: boolean;
  sort_order: number;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
};

export type LocationRecord = {
  id: string;
  market_id: string;
  parent_id: string | null;
  kind: LocationKind;
  name: string;
  slug: string;
  summary: string | null;
  body: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  sort_order: number;
  markets?: Pick<Market, "slug" | "name" | "short_name"> | null;
};

export type PropertyImage = {
  id: string;
  url: string;
  public_id: string | null;
  alt: string | null;
  sort_order: number;
  is_cover: boolean;
};

export type PropertyRecord = {
  id: string;
  market_id: string;
  category_id: string;
  location_id: string | null;
  project_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number | null;
  price_on_request: boolean;
  price_visible: boolean;
  area_value: number | null;
  area_unit: string | null;
  bedrooms: number | null;
  property_status: PropertyStatus;
  publish_status: PublishStatus;
  featured: boolean;
  amenities: string[];
  specs: Record<string, string | number | null>;
  map_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  markets?: Pick<Market, "slug" | "name" | "short_name"> | null;
  property_categories?: Pick<Category, "slug" | "name"> | null;
  locations?: Pick<LocationRecord, "slug" | "name" | "kind"> | null;
  projects?: { slug: string; name: string } | null;
  property_images?: PropertyImage[];
};

export type ProjectImage = {
  id: string;
  url: string;
  public_id: string | null;
  alt: string | null;
  sort_order: number;
};

export type ProjectRecord = {
  id: string;
  market_id: string;
  location_id: string | null;
  name: string;
  slug: string;
  developer_name: string | null;
  description: string | null;
  status: string | null;
  rera_number: string | null;
  logo_url: string | null;
  logo_public_id: string | null;
  cover_image_url: string | null;
  cover_image_public_id: string | null;
  seo_title: string | null;
  seo_description: string | null;
  publish_status: PublishStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
  markets?: Pick<Market, "slug" | "name" | "short_name"> | null;
  locations?: Pick<LocationRecord, "slug" | "name"> | null;
  project_images?: ProjectImage[];
};

export type BlogRecord = {
  id: string;
  category_id: string | null;
  market_id: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image_url: string | null;
  featured_image_public_id: string | null;
  author_name: string | null;
  published_at: string | null;
  publish_status: PublishStatus;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  blog_categories?: { slug: string; name: string } | null;
  markets?: Pick<Market, "slug" | "name"> | null;
};

export type PropertySearchParams = {
  q?: string;
  category?: string;
  market?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  minArea?: string;
  maxArea?: string;
  status?: string;
  sort?: string;
  page?: string;
};
