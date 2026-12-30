"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withSaved } from "@/lib/admin-redirect";
import { requireAdmin } from "@/lib/auth";
import { deleteCloudinaryImage } from "@/lib/cloudinary";
import { sendEnquiryAlert } from "@/lib/email";
import { slugify } from "@/lib/format";
import {
  parseGalleryCategories,
  parseOfficePhotos,
  serializeGalleryCategories,
  serializeOfficePhotos,
  type GalleryCategory,
  type OfficePhoto,
} from "@/lib/office-gallery";
import { HOME_HERO } from "@/lib/media";
import { defaultPage, mergePage } from "@/lib/pages";
import { normalizeAlertEmail } from "@/lib/private-settings";
import { revalidatePublicContent } from "@/lib/revalidate";
import { sanitizeRichText } from "@/lib/sanitize-html";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function optional(formData: FormData, key: string) {
  const value = str(formData, key);
  return value || null;
}

function num(formData: FormData, key: string) {
  const value = str(formData, key);
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function refreshAdmin(path: string) {
  revalidatePublicContent();
  revalidatePath(path);
  revalidatePath("/admin");
  revalidatePath("/admin/properties");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/blogs");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/locations");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/pages");
  revalidatePath("/admin/account");
  revalidatePath("/admin/tools");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/hero");
  revalidatePath("/admin/site-maps");
  revalidatePath("/site-maps");
}

function idsFrom(formData: FormData) {
  return formData
    .getAll("ids")
    .map((value) => String(value).trim())
    .filter(Boolean);
}

function isAllowedImageUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function pendingPropertyImages(formData: FormData) {
  const urls = formData.getAll("image_url").map((value) => String(value).trim());
  const publicIds = formData.getAll("image_public_id").map((value) => String(value).trim());
  return urls
    .map((url, index) => ({
      url,
      public_id: publicIds[index] || null,
    }))
    .filter((image) => isAllowedImageUrl(image.url));
}

function nextPath(formData: FormData, fallback: string) {
  const next = str(formData, "next");
  return next.startsWith("/admin") ? next : fallback;
}

function redirectSaved(path: string): never {
  redirect(withSaved(path));
}

function maybeRedirectSaved(formData: FormData, path: string) {
  if (str(formData, "no_redirect") === "1") return;
  redirectSaved(path);
}

function enquiryTable(kind: string) {
  if (kind === "seller") return "seller_enquiries";
  if (kind === "general") return "general_enquiries";
  return "property_enquiries";
}

async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  table: "properties" | "projects" | "blogs",
  base: string,
  excludeId?: string,
) {
  const root = slugify(base) || "item";
  let slug = root;
  let index = 2;
  while (true) {
    const { data } = await supabase.from(table).select("id").eq("slug", slug).maybeSingle();
    if (!data || (excludeId && data.id === excludeId)) return slug;
    slug = `${root}-${index}`;
    index += 1;
  }
}

export async function saveProperty(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  const payload = {
    title,
    slug: await uniqueSlug(supabase, "properties", str(formData, "slug") || title, id || undefined),
    description: sanitizeRichText(optional(formData, "description")),
    short_description: optional(formData, "short_description"),
    market_id: str(formData, "market_id"),
    category_id: str(formData, "category_id"),
    location_id: optional(formData, "location_id"),
    project_id: optional(formData, "project_id"),
    price: num(formData, "price"),
    price_on_request: formData.get("price_on_request") === "on",
    price_visible: formData.get("price_visible") === "on",
    area_value: num(formData, "area_value"),
    area_unit: optional(formData, "area_unit"),
    bedrooms: num(formData, "bedrooms"),
    property_status: str(formData, "property_status") || "available",
    publish_status: str(formData, "publish_status") || "draft",
    featured: formData.get("featured") === "on",
    amenities: str(formData, "amenities")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    specs: {
      dimensions: optional(formData, "dimensions"),
      facing: optional(formData, "facing"),
      road_width: optional(formData, "road_width"),
      bathrooms: optional(formData, "bathrooms"),
      floor: optional(formData, "floor"),
      total_floors: optional(formData, "total_floors"),
      furnishing: optional(formData, "furnishing"),
      built_up_area: optional(formData, "built_up_area"),
      carpet_area: optional(formData, "carpet_area"),
      permitted_usage: optional(formData, "permitted_usage"),
      infrastructure: optional(formData, "infrastructure"),
      land_classification: optional(formData, "land_classification"),
      highlights: optional(formData, "highlights"),
      considerations: optional(formData, "considerations"),
      nearby: optional(formData, "nearby"),
      possession: optional(formData, "possession"),
      ownership: optional(formData, "ownership"),
      documentation: optional(formData, "documentation"),
      parking: optional(formData, "parking"),
      extra_fields: optional(formData, "extra_fields"),
    },
    map_url: optional(formData, "map_url"),
    seo_title: optional(formData, "seo_title"),
    seo_description: optional(formData, "seo_description"),
  };

  if (payload.location_id) {
    const { data: location } = await supabase
      .from("locations")
      .select("market_id")
      .eq("id", payload.location_id)
      .maybeSingle();
    if (!location || location.market_id !== payload.market_id) {
      throw new Error("Select a location from the same market as the property.");
    }
  }

  if (payload.project_id) {
    const { data: project } = await supabase
      .from("projects")
      .select("market_id")
      .eq("id", payload.project_id)
      .maybeSingle();
    if (!project || project.market_id !== payload.market_id) {
      throw new Error("Select a project from the same market as the property.");
    }
  }

  if (id) {
    const { error } = await supabase.from("properties").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
    refreshAdmin("/admin/properties");
    redirectSaved(`/admin/properties/${id}`);
  }

  const { data, error } = await supabase.from("properties").insert(payload).select("id").single();
  if (error) throw new Error(error.message);

  const pendingImages = pendingPropertyImages(formData);
  if (pendingImages.length) {
    const { error: imageError } = await supabase.from("property_images").insert(
      pendingImages.map((image, index) => ({
        property_id: data.id,
        url: image.url,
        public_id: image.public_id,
        sort_order: index + 1,
        is_cover: index === 0,
      })),
    );
    if (imageError) throw new Error(imageError.message);
  }

  refreshAdmin("/admin/properties");
  redirectSaved(`/admin/properties/${data.id}`);
}

export async function deleteProperty(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data: images } = await supabase.from("property_images").select("public_id").eq("property_id", id);
  for (const image of images || []) {
    await deleteCloudinaryImage(image.public_id);
  }
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/properties");
  redirectSaved("/admin/properties");
}

export async function addPropertyImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const propertyId = str(formData, "property_id");
  const { data: existing } = await supabase
    .from("property_images")
    .select("id, sort_order")
    .eq("property_id", propertyId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const imageUrl = str(formData, "url");
  if (!isAllowedImageUrl(imageUrl)) throw new Error("Enter a valid image URL.");
  const { error } = await supabase.from("property_images").insert({
    property_id: propertyId,
    url: imageUrl,
    public_id: optional(formData, "public_id"),
    alt: optional(formData, "alt"),
    sort_order: (existing?.[0]?.sort_order || 0) + 1,
    is_cover: formData.get("is_cover") === "on" || !existing?.length,
  });
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/properties/${propertyId}`);
  maybeRedirectSaved(formData, `/admin/properties/${propertyId}`);
}

export async function deletePropertyImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const propertyId = str(formData, "property_id");
  const { data } = await supabase.from("property_images").select("public_id").eq("id", id).maybeSingle();
  await deleteCloudinaryImage(data?.public_id);
  const { error } = await supabase.from("property_images").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/properties/${propertyId}`);
  maybeRedirectSaved(formData, `/admin/properties/${propertyId}`);
}

export async function saveProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  const payload = {
    name,
    slug: await uniqueSlug(supabase, "projects", str(formData, "slug") || name, id || undefined),
    market_id: str(formData, "market_id"),
    location_id: optional(formData, "location_id"),
    developer_name: optional(formData, "developer_name"),
    description: sanitizeRichText(optional(formData, "description")),
    status: optional(formData, "status"),
    rera_number: optional(formData, "rera_number"),
    logo_url: optional(formData, "logo_url"),
    logo_public_id: optional(formData, "logo_public_id"),
    cover_image_url: optional(formData, "cover_image_url"),
    cover_image_public_id: optional(formData, "cover_image_public_id"),
    seo_title: optional(formData, "seo_title"),
    seo_description: optional(formData, "seo_description"),
    publish_status: str(formData, "publish_status") || "draft",
    featured: formData.get("featured") === "on",
  };

  if (payload.location_id) {
    const { data: location } = await supabase
      .from("locations")
      .select("market_id")
      .eq("id", payload.location_id)
      .maybeSingle();
    if (!location || location.market_id !== payload.market_id) {
      throw new Error("Select a location from the same market as the project.");
    }
  }

  if (id) {
    const { data: existing } = await supabase
      .from("projects")
      .select("logo_public_id, cover_image_public_id, logo_url, cover_image_url")
      .eq("id", id)
      .maybeSingle();
    if (!payload.logo_public_id && existing?.logo_public_id && payload.logo_url === existing.logo_url) {
      payload.logo_public_id = existing.logo_public_id;
    }
    if (
      !payload.cover_image_public_id &&
      existing?.cover_image_public_id &&
      payload.cover_image_url === existing.cover_image_url
    ) {
      payload.cover_image_public_id = existing.cover_image_public_id;
    }
    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
    refreshAdmin("/admin/projects");
    redirectSaved(`/admin/projects/${id}`);
  }

  const { data, error } = await supabase.from("projects").insert(payload).select("id").single();
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/projects");
  redirectSaved(`/admin/projects/${data.id}`);
}

export async function deleteProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data: project } = await supabase
    .from("projects")
    .select("logo_public_id, cover_image_public_id")
    .eq("id", id)
    .maybeSingle();
  await deleteCloudinaryImage(project?.logo_public_id);
  await deleteCloudinaryImage(project?.cover_image_public_id);
  const { data: images } = await supabase.from("project_images").select("public_id").eq("project_id", id);
  for (const image of images || []) {
    await deleteCloudinaryImage(image.public_id);
  }
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/projects");
  redirectSaved("/admin/projects");
}

export async function saveProjectMedia(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const kind = str(formData, "kind");
  const url = str(formData, "url");
  if (!id || (kind !== "logo" && kind !== "cover")) {
    throw new Error("Unable to save this project photograph.");
  }
  if (!isAllowedImageUrl(url)) throw new Error("Enter a valid image URL.");

  const payload =
    kind === "logo"
      ? { logo_url: url, logo_public_id: optional(formData, "public_id") }
      : { cover_image_url: url, cover_image_public_id: optional(formData, "public_id") };
  const { error } = await supabase.from("projects").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/projects/${id}`);
}

export async function addProjectImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const projectId = str(formData, "project_id");
  const { data: existing } = await supabase
    .from("project_images")
    .select("id, sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const imageUrl = str(formData, "url");
  if (!isAllowedImageUrl(imageUrl)) throw new Error("Enter a valid image URL.");
  const { error } = await supabase.from("project_images").insert({
    project_id: projectId,
    url: imageUrl,
    public_id: optional(formData, "public_id"),
    alt: optional(formData, "alt"),
    sort_order: (existing?.[0]?.sort_order || 0) + 1,
  });
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/projects/${projectId}`);
  maybeRedirectSaved(formData, `/admin/projects/${projectId}`);
}

export async function deleteProjectImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const projectId = str(formData, "project_id");
  const { data } = await supabase.from("project_images").select("public_id").eq("id", id).maybeSingle();
  await deleteCloudinaryImage(data?.public_id);
  const { error } = await supabase.from("project_images").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/projects/${projectId}`);
  maybeRedirectSaved(formData, `/admin/projects/${projectId}`);
}

export async function saveBlog(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  const publishStatus = str(formData, "publish_status") || "draft";
  const payload = {
    title,
    slug: await uniqueSlug(supabase, "blogs", str(formData, "slug") || title, id || undefined),
    excerpt: optional(formData, "excerpt"),
    content: sanitizeRichText(optional(formData, "content")),
    category_id: optional(formData, "category_id"),
    market_id: optional(formData, "market_id"),
    featured_image_url: optional(formData, "featured_image_url"),
    featured_image_public_id: optional(formData, "featured_image_public_id"),
    author_name: optional(formData, "author_name") || "Anupam Properties",
    publish_status: publishStatus,
    published_at: publishStatus === "published" ? new Date().toISOString() : null,
    seo_title: optional(formData, "seo_title"),
    seo_description: optional(formData, "seo_description"),
  };

  if (id) {
    const { data: existing } = await supabase
      .from("blogs")
      .select("published_at, featured_image_public_id")
      .eq("id", id)
      .maybeSingle();
    if (publishStatus === "published" && existing?.published_at) {
      payload.published_at = existing.published_at;
    }
    if (!payload.featured_image_public_id && existing?.featured_image_public_id && payload.featured_image_url) {
      payload.featured_image_public_id = existing.featured_image_public_id;
    }
    const { error } = await supabase.from("blogs").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
    refreshAdmin("/admin/blogs");
    redirectSaved(`/admin/blogs/${id}`);
  }

  const { data, error } = await supabase.from("blogs").insert(payload).select("id").single();
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/blogs");
  redirectSaved(`/admin/blogs/${data.id}`);
}

export async function deleteBlog(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data } = await supabase.from("blogs").select("featured_image_public_id").eq("id", id).maybeSingle();
  await deleteCloudinaryImage(data?.featured_image_public_id);
  const { error } = await supabase.from("blogs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/blogs");
  redirectSaved("/admin/blogs");
}

export async function saveLocation(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  const payload = {
    market_id: str(formData, "market_id"),
    parent_id: optional(formData, "parent_id"),
    kind: str(formData, "kind"),
    name,
    slug: str(formData, "slug") || slugify(name),
    summary: optional(formData, "summary"),
    body: sanitizeRichText(optional(formData, "body")),
    seo_title: optional(formData, "seo_title"),
    seo_description: optional(formData, "seo_description"),
    is_published: formData.get("is_published") === "on",
    sort_order: num(formData, "sort_order") || 0,
  };

  if (id) {
    const { error } = await supabase.from("locations").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("locations").insert(payload);
    if (error) throw new Error(error.message);
  }
  refreshAdmin("/admin/locations");
  redirectSaved("/admin/locations");
}

export async function deleteLocation(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("locations").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/locations");
  redirectSaved("/admin/locations");
}

export async function saveMarket(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const payload = {
    name: str(formData, "name"),
    slug: str(formData, "slug") || slugify(str(formData, "name")),
    short_name: str(formData, "short_name"),
    description: optional(formData, "description"),
    is_primary: formData.get("is_primary") === "on",
    sort_order: num(formData, "sort_order") || 0,
  };
  const { error } = id
    ? await supabase.from("markets").update(payload).eq("id", id)
    : await supabase.from("markets").insert(payload);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/locations");
  redirectSaved("/admin/locations");
}

export async function saveSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const phones = str(formData, "phones")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
  const social_links = {
    instagram: str(formData, "instagram"),
    instagram_reels: str(formData, "instagram_reels"),
    facebook: str(formData, "facebook"),
    x: str(formData, "x"),
    youtube: str(formData, "youtube"),
    linkedin: str(formData, "linkedin"),
    other: str(formData, "other"),
  };

  const { error } = await supabase.from("site_settings").upsert({
    id: 1,
    business_name: str(formData, "business_name"),
    tagline: str(formData, "tagline"),
    logo_url: str(formData, "logo_url") || "/brand-logo-white.png",
    established_year: num(formData, "established_year") || 2005,
    email: str(formData, "email"),
    whatsapp_number: str(formData, "whatsapp_number"),
    phones,
    primary_office_label: str(formData, "primary_office_label"),
    primary_office_address: str(formData, "primary_office_address"),
    secondary_office_label: str(formData, "secondary_office_label"),
    secondary_office_address: str(formData, "secondary_office_address"),
    primary_maps_url: optional(formData, "primary_maps_url"),
    secondary_maps_url: optional(formData, "secondary_maps_url"),
    primary_maps_embed_url: optional(formData, "primary_maps_embed_url"),
    secondary_maps_embed_url: optional(formData, "secondary_maps_embed_url"),
    social_links,
    business_hours: optional(formData, "business_hours"),
    footer_text: optional(formData, "footer_text"),
  });
  if (error) throw new Error(error.message);

  const enquiryAlertEmail = normalizeAlertEmail(str(formData, "enquiry_alert_email"));
  if (!enquiryAlertEmail) {
    throw new Error("Enter a valid enquiry alert email.");
  }
  const { error: alertError } = await supabase.from("private_settings").upsert({
    id: 1,
    enquiry_alert_email: enquiryAlertEmail,
  });
  if (alertError) throw new Error(alertError.message);

  const dholeraEnabled = formData.get("dholera_enabled") === "on";
  const fallback = defaultPage("dholera");
  const { data: dholeraPage } = await supabase.from("site_pages").select("*").eq("slug", "dholera").maybeSingle();
  const extras = {
    ...(fallback?.extras || {}),
    ...((dholeraPage?.extras && typeof dholeraPage.extras === "object" ? dholeraPage.extras : {}) as Record<string, string>),
    public_enabled: dholeraEnabled ? "true" : "false",
  };
  const { error: dholeraError } = dholeraPage
    ? await supabase
        .from("site_pages")
        .update({ show_in_nav: dholeraEnabled, extras })
        .eq("slug", "dholera")
    : await supabase.from("site_pages").insert({
        id: "dholera",
        slug: "dholera",
        path: fallback?.path || "/dholera",
        name: fallback?.name || "Dholera",
        nav_label: fallback?.nav_label || "Dholera",
        show_in_nav: dholeraEnabled,
        nav_order: fallback?.nav_order || 5,
        eyebrow: fallback?.eyebrow || "Dholera",
        title: fallback?.title || "Dholera Smart City property",
        description: fallback?.description || null,
        body: fallback?.body || null,
        hero_image_url: fallback?.hero_image_url || null,
        seo_title: fallback?.seo_title || null,
        seo_description: fallback?.seo_description || null,
        extras,
      });
  if (dholeraError) throw new Error(dholeraError.message);

  refreshAdmin("/admin/settings");
  redirectSaved("/admin/settings");
}

export async function saveSitePage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const slug = str(formData, "slug");
  const fallback = defaultPage(slug);
  if (!fallback) throw new Error("Unknown page.");
  const { data: existing } = await supabase
    .from("site_pages")
    .select("extras, hero_image_url")
    .eq("slug", slug)
    .maybeSingle();
  const extras: Record<string, string> = {
    ...fallback.extras,
    ...((existing?.extras && typeof existing.extras === "object" ? existing.extras : {}) as Record<string, string>),
  };
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("extra_")) extras[key.slice(6)] = String(value || "").trim();
  }

  const { error } = await supabase.from("site_pages").upsert({
    id: slug,
    slug,
    path: fallback.path,
    name: str(formData, "name") || fallback.name,
    nav_label: optional(formData, "nav_label"),
    show_in_nav: formData.get("show_in_nav") === "on",
    nav_order: num(formData, "nav_order") || 0,
    eyebrow: optional(formData, "eyebrow"),
    title: str(formData, "title"),
    description: optional(formData, "description"),
    body: optional(formData, "body"),
    hero_image_url:
      slug === "home"
        ? existing?.hero_image_url || fallback.hero_image_url
        : optional(formData, "hero_image_url"),
    seo_title: optional(formData, "seo_title"),
    seo_description: optional(formData, "seo_description"),
    extras,
  });
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/pages");
  redirectSaved(`/admin/pages/${slug}`);
}

async function writeHomePage(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  heroImageUrl: string,
  heroPublicId: string | null,
) {
  const { data } = await supabase.from("site_pages").select("*").eq("slug", "home").maybeSingle();
  const page = mergePage("home", data);
  const extras = { ...page.extras };
  if (heroPublicId) extras.hero_image_public_id = heroPublicId;
  else delete extras.hero_image_public_id;

  const { error } = await supabase.from("site_pages").upsert({
    id: "home",
    slug: "home",
    path: page.path,
    name: page.name,
    nav_label: page.nav_label,
    show_in_nav: page.show_in_nav,
    nav_order: page.nav_order,
    eyebrow: page.eyebrow,
    title: page.title,
    description: page.description,
    body: page.body,
    hero_image_url: heroImageUrl,
    seo_title: page.seo_title,
    seo_description: page.seo_description,
    extras,
  });
  if (error) throw new Error(error.message);
}

export async function saveHomepageHero(input: { url: string; publicId: string }) {
  const { supabase } = await requireAdmin();
  const url = input.url.trim();
  if (!isAllowedImageUrl(url)) throw new Error("Enter a valid image URL.");
  const { data } = await supabase.from("site_pages").select("extras").eq("slug", "home").maybeSingle();
  const previousPublicId =
    data?.extras && typeof data.extras === "object"
      ? String((data.extras as Record<string, string>).hero_image_public_id || "")
      : "";
  await writeHomePage(supabase, url, input.publicId.trim() || null);
  if (previousPublicId && previousPublicId !== input.publicId) {
    await deleteCloudinaryImage(previousPublicId);
  }
  refreshAdmin("/admin/hero");
  revalidatePath("/");
}

export async function deleteHomepageHero() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_pages").select("extras").eq("slug", "home").maybeSingle();
  const previousPublicId =
    data?.extras && typeof data.extras === "object"
      ? String((data.extras as Record<string, string>).hero_image_public_id || "")
      : "";
  await writeHomePage(supabase, HOME_HERO, null);
  if (previousPublicId) await deleteCloudinaryImage(previousPublicId);
  refreshAdmin("/admin/hero");
  revalidatePath("/");
}

async function readGalleryState(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"]) {
  const { data } = await supabase.from("site_pages").select("*").eq("slug", "gallery").maybeSingle();
  const page = mergePage("gallery", data);
  const categories = parseGalleryCategories(page.extras.gallery_categories);
  const knownIds = new Set(categories.map((category) => category.id));
  const photos = parseOfficePhotos(page.extras.office_photos).map((photo) => ({
    ...photo,
    category_id: photo.category_id && knownIds.has(photo.category_id) ? photo.category_id : null,
  }));
  return { page, photos, categories };
}

async function writeGalleryState(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  input: { photos: OfficePhoto[]; categories: GalleryCategory[] },
) {
  const { page } = await readGalleryState(supabase);
  const extras = {
    ...page.extras,
    office_photos: serializeOfficePhotos(input.photos),
    gallery_categories: serializeGalleryCategories(input.categories),
  };
  const { error } = await supabase.from("site_pages").upsert({
    id: "gallery",
    slug: "gallery",
    path: page.path,
    name: page.name,
    nav_label: page.nav_label,
    show_in_nav: page.show_in_nav,
    nav_order: page.nav_order,
    eyebrow: page.eyebrow,
    title: page.title,
    description: page.description,
    body: page.body,
    hero_image_url: page.hero_image_url,
    seo_title: page.seo_title,
    seo_description: page.seo_description,
    extras,
  });
  if (error) throw new Error(error.message);
}

function uniqueCategoryName(categories: GalleryCategory[], name: string, exceptId?: string) {
  const needle = name.trim().toLowerCase();
  return !categories.some(
    (category) => category.id !== exceptId && category.name.trim().toLowerCase() === needle,
  );
}

export async function addOfficeGalleryPhoto(input: {
  url: string;
  publicId: string;
  title?: string;
  categoryId?: string | null;
}) {
  const { supabase } = await requireAdmin();
  const url = input.url.trim();
  if (!url) throw new Error("Photograph URL is missing.");
  const { photos, categories } = await readGalleryState(supabase);
  const categoryId =
    input.categoryId && categories.some((category) => category.id === input.categoryId)
      ? input.categoryId
      : null;
  photos.push({
    id: crypto.randomUUID(),
    url,
    public_id: input.publicId || null,
    alt: input.title?.trim() || "Anupam Properties photograph",
    title: input.title?.trim() || "Photograph",
    category_id: categoryId,
  });
  await writeGalleryState(supabase, { photos, categories });
  refreshAdmin("/admin/gallery");
}

export async function updateOfficeGalleryPhoto(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title") || "Photograph";
  const categoryId = str(formData, "category_id");
  const { photos, categories } = await readGalleryState(supabase);
  const next = photos.map((photo) =>
    photo.id === id
      ? {
          ...photo,
          title,
          alt: title,
          category_id: categoryId && categories.some((category) => category.id === categoryId) ? categoryId : null,
        }
      : photo,
  );
  await writeGalleryState(supabase, { photos: next, categories });
  refreshAdmin("/admin/gallery");
  redirectSaved("/admin/gallery");
}

export async function deleteOfficeGalleryPhoto(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { photos, categories } = await readGalleryState(supabase);
  const photo = photos.find((item) => item.id === id);
  await writeGalleryState(supabase, {
    photos: photos.filter((item) => item.id !== id),
    categories,
  });
  await deleteCloudinaryImage(photo?.public_id);
  refreshAdmin("/admin/gallery");
  redirectSaved("/admin/gallery");
}

export async function addGalleryCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = str(formData, "name");
  if (!name) throw new Error("Enter a category name.");
  const { photos, categories } = await readGalleryState(supabase);
  if (!uniqueCategoryName(categories, name)) {
    throw new Error("A category with this name already exists.");
  }
  categories.push({ id: crypto.randomUUID(), name });
  await writeGalleryState(supabase, { photos, categories });
  refreshAdmin("/admin/gallery");
  redirectSaved("/admin/gallery");
}

export async function updateGalleryCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  if (!id || !name) throw new Error("Enter a category name.");
  const { photos, categories } = await readGalleryState(supabase);
  if (!uniqueCategoryName(categories, name, id)) {
    throw new Error("A category with this name already exists.");
  }
  const next = categories.map((category) => (category.id === id ? { ...category, name } : category));
  await writeGalleryState(supabase, { photos, categories: next });
  refreshAdmin("/admin/gallery");
  redirectSaved("/admin/gallery");
}

export async function deleteGalleryCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { photos, categories } = await readGalleryState(supabase);
  await writeGalleryState(supabase, {
    photos: photos.map((photo) => (photo.category_id === id ? { ...photo, category_id: null } : photo)),
    categories: categories.filter((category) => category.id !== id),
  });
  refreshAdmin("/admin/gallery");
  redirectSaved("/admin/gallery");
}

export async function removeSampleContent() {
  const { supabase } = await requireAdmin();
  const [{ data: properties }, { data: projects }, { data: blogs }] = await Promise.all([
    supabase.from("properties").select("id, title"),
    supabase.from("projects").select("id, name"),
    supabase.from("blogs").select("id, title"),
  ]);
  const propertyIds = (properties || [])
    .filter((item: { title: string }) => String(item.title || "").startsWith("Sample —"))
    .map((item: { id: string }) => item.id);
  const projectIds = (projects || [])
    .filter((item: { name: string }) => String(item.name || "").startsWith("Sample —"))
    .map((item: { id: string }) => item.id);
  const blogIds = (blogs || [])
    .filter((item: { title: string }) => String(item.title || "").startsWith("Sample —"))
    .map((item: { id: string }) => item.id);

  if (propertyIds.length) {
    await supabase.from("property_images").delete().in("property_id", propertyIds);
    const { error } = await supabase.from("properties").delete().in("id", propertyIds);
    if (error) throw new Error(error.message);
  }
  if (projectIds.length) {
    await supabase.from("project_images").delete().in("project_id", projectIds);
    const { error } = await supabase.from("projects").delete().in("id", projectIds);
    if (error) throw new Error(error.message);
  }
  if (blogIds.length) {
    const { error } = await supabase.from("blogs").delete().in("id", blogIds);
    if (error) throw new Error(error.message);
  }

  refreshAdmin("/admin/tools");
  revalidatePath("/admin", "layout");
  redirect(withSaved("/admin/tools?removed=1"));
}

export async function updateEnquiry(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const kind = str(formData, "kind");
  const id = str(formData, "id");
  const status = str(formData, "status");
  const note = str(formData, "note");
  const table =
    kind === "property"
      ? "property_enquiries"
      : kind === "seller"
        ? "seller_enquiries"
        : "general_enquiries";

  const { error } = await supabase.from(table).update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  if (note) {
    const { error: noteError } = await supabase.from("enquiry_notes").insert({
      enquiry_kind: kind,
      enquiry_id: id,
      note,
      created_by: userId,
    });
    if (noteError) throw new Error(noteError.message);
  }

  revalidatePath("/admin/enquiries");
  redirectSaved(`/admin/enquiries/${kind}/${id}`);
}

export async function patchProperty(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const payload: Record<string, unknown> = {};
  if (formData.has("publish_status")) payload.publish_status = str(formData, "publish_status");
  if (formData.has("property_status")) payload.property_status = str(formData, "property_status");
  if (formData.has("featured")) payload.featured = str(formData, "featured") === "true";
  const { error } = await supabase.from("properties").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/properties");
  redirectSaved(nextPath(formData, "/admin/properties"));
}

export async function bulkProperties(formData: FormData) {
  const { supabase } = await requireAdmin();
  const ids = idsFrom(formData);
  const intent = str(formData, "intent");
  if (!ids.length) redirect(nextPath(formData, "/admin/properties"));

  if (intent === "delete") {
    const { data: images } = await supabase.from("property_images").select("public_id").in("property_id", ids);
    for (const image of images || []) {
      await deleteCloudinaryImage(image.public_id);
    }
    const { error } = await supabase.from("properties").delete().in("id", ids);
    if (error) throw new Error(error.message);
  } else {
    const payload: Record<string, unknown> = {};
    if (intent === "publish") payload.publish_status = "published";
    if (intent === "draft") payload.publish_status = "draft";
    if (intent === "feature") payload.featured = true;
    if (intent === "unfeature") payload.featured = false;
    if (intent === "available") payload.property_status = "available";
    if (intent === "sold") payload.property_status = "sold";
    if (intent === "reserved") payload.property_status = "reserved";
    if (!Object.keys(payload).length) redirect(nextPath(formData, "/admin/properties"));
    const { error } = await supabase.from("properties").update(payload).in("id", ids);
    if (error) throw new Error(error.message);
  }

  refreshAdmin("/admin/properties");
  redirectSaved(nextPath(formData, "/admin/properties"));
}

export async function duplicateProperty(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data: property } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
  if (!property) throw new Error("Property not found.");
  const { data: images } = await supabase.from("property_images").select("*").eq("property_id", id);

  const title = `${property.title} (copy)`;
  const { data, error } = await supabase
    .from("properties")
    .insert({
      title,
      slug: await uniqueSlug(supabase, "properties", title),
      description: property.description,
      short_description: property.short_description,
      market_id: property.market_id,
      category_id: property.category_id,
      location_id: property.location_id,
      project_id: property.project_id,
      price: property.price,
      price_on_request: property.price_on_request,
      price_visible: property.price_visible,
      area_value: property.area_value,
      area_unit: property.area_unit,
      bedrooms: property.bedrooms,
      property_status: property.property_status,
      publish_status: "draft",
      featured: false,
      amenities: property.amenities || [],
      specs: property.specs || {},
      map_url: property.map_url,
      seo_title: property.seo_title,
      seo_description: property.seo_description,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  if (images?.length) {
    const { error: imageError } = await supabase.from("property_images").insert(
      images.map((image: { url: string; public_id: string | null; alt: string | null; sort_order: number; is_cover: boolean }) => ({
        property_id: data.id,
        url: image.url,
        public_id: image.public_id,
        alt: image.alt,
        sort_order: image.sort_order,
        is_cover: image.is_cover,
      })),
    );
    if (imageError) throw new Error(imageError.message);
  }

  refreshAdmin("/admin/properties");
  redirectSaved(`/admin/properties/${data.id}`);
}

export async function duplicateProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data: project } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!project) throw new Error("Project not found.");
  const { data: images } = await supabase.from("project_images").select("*").eq("project_id", id);

  const name = `${project.name} (copy)`;
  const { data, error } = await supabase
    .from("projects")
    .insert({
      name,
      slug: await uniqueSlug(supabase, "projects", name),
      market_id: project.market_id,
      location_id: project.location_id,
      developer_name: project.developer_name,
      description: project.description,
      status: project.status,
      rera_number: project.rera_number,
      logo_url: project.logo_url,
      logo_public_id: project.logo_public_id,
      cover_image_url: project.cover_image_url,
      cover_image_public_id: project.cover_image_public_id,
      seo_title: project.seo_title,
      seo_description: project.seo_description,
      publish_status: "draft",
      featured: false,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  if (images?.length) {
    const { error: imageError } = await supabase.from("project_images").insert(
      images.map((image: { url: string; public_id: string | null; sort_order: number }) => ({
        project_id: data.id,
        url: image.url,
        public_id: image.public_id,
        sort_order: image.sort_order,
      })),
    );
    if (imageError) throw new Error(imageError.message);
  }

  refreshAdmin("/admin/projects");
  redirectSaved(`/admin/projects/${data.id}`);
}

export async function duplicateBlog(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { data: post } = await supabase.from("blogs").select("*").eq("id", id).maybeSingle();
  if (!post) throw new Error("Article not found.");

  const title = `${post.title} (copy)`;
  const { data, error } = await supabase
    .from("blogs")
    .insert({
      title,
      slug: await uniqueSlug(supabase, "blogs", title),
      excerpt: post.excerpt,
      content: post.content,
      category_id: post.category_id,
      market_id: post.market_id,
      featured_image_url: post.featured_image_url,
      featured_image_public_id: post.featured_image_public_id,
      author_name: post.author_name,
      publish_status: "draft",
      published_at: null,
      seo_title: post.seo_title,
      seo_description: post.seo_description,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  refreshAdmin("/admin/blogs");
  redirectSaved(`/admin/blogs/${data.id}`);
}

export async function setPropertyCover(formData: FormData) {
  const { supabase } = await requireAdmin();
  const propertyId = str(formData, "property_id");
  const id = str(formData, "id");
  await supabase.from("property_images").update({ is_cover: false }).eq("property_id", propertyId);
  const { error } = await supabase.from("property_images").update({ is_cover: true }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin(`/admin/properties/${propertyId}`);
  redirectSaved(`/admin/properties/${propertyId}`);
}

export async function movePropertyImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const propertyId = str(formData, "property_id");
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const { data: images } = await supabase
    .from("property_images")
    .select("id, sort_order")
    .eq("property_id", propertyId)
    .order("sort_order");
  const list = [...(images || [])];
  const index = list.findIndex((image: { id: string }) => image.id === id);
  const swapWith = index + direction;
  if (index < 0 || swapWith < 0 || swapWith >= list.length) {
    redirect(`/admin/properties/${propertyId}`);
  }
  const current = list[index];
  const other = list[swapWith];
  await supabase.from("property_images").update({ sort_order: other.sort_order ?? swapWith }).eq("id", current.id);
  await supabase.from("property_images").update({ sort_order: current.sort_order ?? index }).eq("id", other.id);
  refreshAdmin(`/admin/properties/${propertyId}`);
  redirectSaved(`/admin/properties/${propertyId}`);
}

export async function patchProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const payload: Record<string, unknown> = {};
  if (formData.has("publish_status")) payload.publish_status = str(formData, "publish_status");
  if (formData.has("featured")) payload.featured = str(formData, "featured") === "true";
  const { error } = await supabase.from("projects").update(payload).eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/projects");
  redirectSaved(nextPath(formData, "/admin/projects"));
}

export async function bulkProjects(formData: FormData) {
  const { supabase } = await requireAdmin();
  const ids = idsFrom(formData);
  const intent = str(formData, "intent");
  if (!ids.length) redirect(nextPath(formData, "/admin/projects"));

  if (intent === "delete") {
    const { data: projects } = await supabase
      .from("projects")
      .select("logo_public_id, cover_image_public_id")
      .in("id", ids);
    for (const project of projects || []) {
      await deleteCloudinaryImage(project.logo_public_id);
      await deleteCloudinaryImage(project.cover_image_public_id);
    }
    const { data: images } = await supabase.from("project_images").select("public_id").in("project_id", ids);
    for (const image of images || []) {
      await deleteCloudinaryImage(image.public_id);
    }
    const { error } = await supabase.from("projects").delete().in("id", ids);
    if (error) throw new Error(error.message);
  } else {
    const payload: Record<string, unknown> = {};
    if (intent === "publish") payload.publish_status = "published";
    if (intent === "draft") payload.publish_status = "draft";
    if (intent === "feature") payload.featured = true;
    if (intent === "unfeature") payload.featured = false;
    if (!Object.keys(payload).length) redirect(nextPath(formData, "/admin/projects"));
    const { error } = await supabase.from("projects").update(payload).in("id", ids);
    if (error) throw new Error(error.message);
  }

  refreshAdmin("/admin/projects");
  redirectSaved(nextPath(formData, "/admin/projects"));
}

export async function moveProjectImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const projectId = str(formData, "project_id");
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const { data: images } = await supabase
    .from("project_images")
    .select("id, sort_order")
    .eq("project_id", projectId)
    .order("sort_order");
  const list = [...(images || [])];
  const index = list.findIndex((image: { id: string }) => image.id === id);
  const swapWith = index + direction;
  if (index < 0 || swapWith < 0 || swapWith >= list.length) {
    redirect(`/admin/projects/${projectId}`);
  }
  const current = list[index];
  const other = list[swapWith];
  await supabase.from("project_images").update({ sort_order: other.sort_order ?? swapWith }).eq("id", current.id);
  await supabase.from("project_images").update({ sort_order: current.sort_order ?? index }).eq("id", other.id);
  refreshAdmin(`/admin/projects/${projectId}`);
  redirectSaved(`/admin/projects/${projectId}`);
}

export async function patchBlog(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const publishStatus = str(formData, "publish_status");
  const payload: Record<string, unknown> = { publish_status: publishStatus };
  if (publishStatus === "published") {
    const { data: existing } = await supabase.from("blogs").select("published_at").eq("id", id).maybeSingle();
    payload.published_at = existing?.published_at || new Date().toISOString();
  }
  const { error } = await supabase.from("blogs").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/blogs");
  redirectSaved(nextPath(formData, "/admin/blogs"));
}

export async function bulkBlogs(formData: FormData) {
  const { supabase } = await requireAdmin();
  const ids = idsFrom(formData);
  const intent = str(formData, "intent");
  if (!ids.length) redirect(nextPath(formData, "/admin/blogs"));

  if (intent === "delete") {
    const { data } = await supabase.from("blogs").select("featured_image_public_id").in("id", ids);
    for (const post of data || []) {
      await deleteCloudinaryImage(post.featured_image_public_id);
    }
    const { error } = await supabase.from("blogs").delete().in("id", ids);
    if (error) throw new Error(error.message);
  } else if (intent === "publish" || intent === "draft") {
    const { data } = await supabase.from("blogs").select("id, published_at").in("id", ids);
    for (const post of data || []) {
      const { error } = await supabase
        .from("blogs")
        .update({
          publish_status: intent === "publish" ? "published" : "draft",
          published_at:
            intent === "publish" ? post.published_at || new Date().toISOString() : post.published_at,
        })
        .eq("id", post.id);
      if (error) throw new Error(error.message);
    }
  }

  refreshAdmin("/admin/blogs");
  redirectSaved(nextPath(formData, "/admin/blogs"));
}

export async function savePropertyCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  const payload = {
    name,
    slug: str(formData, "slug") || slugify(name),
    description: optional(formData, "description"),
    sort_order: num(formData, "sort_order") || 0,
  };
  const { error } = id
    ? await supabase.from("property_categories").update(payload).eq("id", id)
    : await supabase.from("property_categories").insert(payload);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/categories");
  redirectSaved("/admin/categories");
}

export async function deletePropertyCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const { count } = await supabase
    .from("properties")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);
  if (count) throw new Error("Move or delete properties in this category before deleting it.");
  const { error } = await supabase.from("property_categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/categories");
  redirectSaved("/admin/categories");
}

export async function saveBlogCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  const payload = {
    name,
    slug: str(formData, "slug") || slugify(name),
  };
  const { error } = id
    ? await supabase.from("blog_categories").update(payload).eq("id", id)
    : await supabase.from("blog_categories").insert(payload);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/categories");
  redirectSaved("/admin/categories");
}

export async function deleteBlogCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("blog_categories").delete().eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/categories");
  redirectSaved("/admin/categories");
}

export async function deleteMarket(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const [{ count: locationCount }, { count: propertyCount }, { count: projectCount }] = await Promise.all([
    supabase.from("locations").select("id", { count: "exact", head: true }).eq("market_id", id),
    supabase.from("properties").select("id", { count: "exact", head: true }).eq("market_id", id),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("market_id", id),
  ]);
  if (locationCount || propertyCount || projectCount) {
    throw new Error("Remove locations, properties and projects from this market before deleting it.");
  }
  const { error } = await supabase.from("markets").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/locations");
  redirectSaved("/admin/locations");
}

export async function toggleLocationPublished(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("locations")
    .update({ is_published: str(formData, "is_published") === "true" })
    .eq("id", str(formData, "id"));
  if (error) throw new Error(error.message);
  refreshAdmin("/admin/locations");
  redirectSaved("/admin/locations");
}

export async function bulkEnquiries(formData: FormData) {
  const { supabase } = await requireAdmin();
  const ids = idsFrom(formData);
  const kind = str(formData, "kind");
  const intent = str(formData, "intent");
  if (!ids.length) redirect(nextPath(formData, "/admin/enquiries"));
  const table = enquiryTable(kind);

  if (intent === "delete") {
    await supabase.from("enquiry_notes").delete().eq("enquiry_kind", kind).in("enquiry_id", ids);
    const { error } = await supabase.from(table).delete().in("id", ids);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from(table).update({ status: intent }).in("id", ids);
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  redirectSaved(nextPath(formData, `/admin/enquiries?kind=${kind}`));
}

export async function updateVisitorLead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const status = str(formData, "status");
  const storage = str(formData, "storage") === "general_enquiries" ? "general_enquiries" : "visitor_leads";
  const { error } = await supabase.from(storage).update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/leads");
  redirectSaved(`/admin/leads/${id}`);
}

export async function deleteVisitorLead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData, "id");
  const storage = str(formData, "storage") === "general_enquiries" ? "general_enquiries" : "visitor_leads";
  const { error } = await supabase.from(storage).delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/leads");
  redirectSaved("/admin/leads");
}

export async function deleteEnquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = str(formData, "kind");
  const id = str(formData, "id");
  await supabase.from("enquiry_notes").delete().eq("enquiry_kind", kind).eq("enquiry_id", id);
  const { error } = await supabase.from(enquiryTable(kind)).delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/enquiries");
  redirectSaved(`/admin/enquiries?kind=${kind}`);
}

export async function sendTestEnquiryAlert() {
  await requireAdmin();
  const result = await sendEnquiryAlert({
    kind: "test",
    name: "Admin test",
    phone: "0000000000",
    message: "This is a test alert from Admin Settings. No visitor submitted this form.",
  });
  if (!result.ok) {
    redirect(withSaved("/admin/settings?alert=error"));
  }
  redirect(withSaved("/admin/settings?alert=sent"));
}
