import { HOME_HERO, MEDIA } from "@/lib/media";
import { storedCopy } from "@/lib/seo-copy";

export type SitePage = {
  id: string;
  slug: string;
  path: string;
  name: string;
  nav_label: string | null;
  show_in_nav: boolean;
  nav_order: number;
  eyebrow: string | null;
  title: string;
  description: string | null;
  body: string | null;
  hero_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  extras: Record<string, string>;
};

export type ExtraField = {
  key: string;
  label: string;
  multiline?: boolean;
};

export const DEFAULT_PAGES: SitePage[] = [
  {
    id: "home",
    slug: "home",
    path: "/",
    name: "Homepage",
    nav_label: "Home",
    show_in_nav: true,
    nav_order: 1,
    eyebrow: null,
    title: "Buy or sell property in YEIDA and Greater Noida",
    description:
      "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Search current listings or send your requirement.",
    body: null,
    hero_image_url: HOME_HERO,
    seo_title: "YEIDA Plots and Greater Noida Property Dealer | Anupam Properties",
    seo_description:
      "Anupam Properties helps buyers and sellers with YEIDA plots, Greater Noida property and Yamuna Expressway real estate. Greater Noida office, established 2005.",
    extras: {
      discovery_eyebrow: "Discovery",
      discovery_heading: "Find a property and enquire in minutes.",
      discovery_text:
        "Filter by keyword, category, location, budget and area, then open a listing to call, WhatsApp or send an enquiry.",
      discovery_cta: "Prefer to talk? Contact the team",
      categories_eyebrow: "Property options",
      categories_heading: "Browse published listings",
      categories_text:
        "Open a category to review the properties currently published on this website.",
      featured_eyebrow: "Current listings",
      featured_heading: "Properties ready for a closer look",
      featured_text: "",
      yeida_eyebrow: "YEIDA destination",
      yeida_heading: "Yamuna Expressway, Greater Noida and the Jewar corridor.",
      yeida_text:
        "Open a sector or location, review published listings, then enquire, call or WhatsApp for availability.",
      yeida_cta: "Enter YEIDA",
      dholera_eyebrow: "Dholera",
      dholera_heading: "Dholera Smart City",
      dholera_text:
        "Looking at Dholera? Browse listings and projects, then send a requirement for a callback.",
      dholera_cta: "Explore Dholera",
      projects_eyebrow: "Projects",
      projects_heading: "Published developments",
      why_eyebrow: "About Anupam Properties",
      why_heading: "Director Saurabh Hans. Real estate since 2005, Yamuna Expressway since 2010.",
      why_1_title: "Director",
      why_1_text: "Anupam Properties is directed by Saurabh Hans.",
      why_2_title: "Since 2005",
      why_2_text:
        "The firm has worked with buyers and sellers in real estate since 2005, and in Yamuna Expressway since 2010.",
      why_3_title: "Easy next step",
      why_3_text:
        "Call, WhatsApp or send a form. Property enquiries keep the listing details with your message.",
      why_text: "Visit the Faridabad Head Office or Greater Noida Site Office, or call the team with the listing you want to discuss.",
      journal_eyebrow: "Journal",
      journal_heading: "Latest news and blogs",
      contact_eyebrow: "Contact",
      contact_heading: "Share a requirement with the team.",
      contact_text: "The team will respond using the published contact details.",
    },
  },
  {
    id: "properties",
    slug: "properties",
    path: "/properties",
    name: "Buy Property",
    nav_label: "Buy Property",
    show_in_nav: true,
    nav_order: 2,
    eyebrow: "Buy Property",
    title: "YEIDA plots and Greater Noida property listings",
    description:
      "Search YEIDA plots, Greater Noida homes, commercial space and other published listings by location, budget and area.",
    body: null,
    hero_image_url: MEDIA.hero,
    seo_title: "YEIDA Plots and Greater Noida Property Listings | Anupam Properties",
    seo_description:
      "Browse YEIDA plots and Greater Noida property listings, then call, WhatsApp or enquire with Anupam Properties.",
    extras: {},
  },
  {
    id: "sell",
    slug: "sell",
    path: "/sell",
    name: "Sell Property",
    nav_label: "Sell Property",
    show_in_nav: true,
    nav_order: 3,
    eyebrow: "Sell Property",
    title: "Share the property you want to sell",
    description: "Share the property you want to sell. The team will review the details and contact you.",
    body: "Include the location, category and any verified details you already have. Photographs are optional and help the team review the property.",
    hero_image_url: MEDIA.sell,
    seo_title: "Sell Property in YEIDA and Greater Noida | Anupam Properties",
    seo_description:
      "Submit your YEIDA, Greater Noida or Yamuna Expressway property details to Anupam Properties.",
    extras: {
      body_eyebrow: "Submission",
      body_heading: "A clear record for the advisory team.",
    },
  },
  {
    id: "yeida",
    slug: "yeida",
    path: "/yeida",
    name: "YEIDA",
    nav_label: "YEIDA",
    show_in_nav: true,
    nav_order: 4,
    eyebrow: "YEIDA",
    title: "YEIDA plots, Yamuna Expressway and Greater Noida",
    description:
      "Search residential plots, commercial plots, flats, industrial plots and agricultural land across YEIDA, Yamuna Expressway, Greater Noida and Jewar, then enquire on a listing.",
    body: "Buyers usually compare YEIDA sector plots with Greater Noida and the Jewar Airport region because these locations share the Yamuna Expressway corridor. Each listing should be reviewed on its own documents, location assignment and current availability.",
    hero_image_url: MEDIA.yeida,
    seo_title: "YEIDA Plots and Yamuna Expressway Property | Anupam Properties",
    seo_description:
      "Explore YEIDA plots, sectors, Yamuna Expressway and Greater Noida property with Anupam Properties.",
    extras: {
      categories_heading: "YEIDA property types",
      locations_eyebrow: "Location discovery",
      locations_heading: "Sectors and corridor locations",
      locations_text:
        "These are the published location records for the YEIDA market. Open a location to review assigned listings. Map links appear on a listing only when a verified map URL is stored.",
      featured_heading: "Featured YEIDA properties",
      context_eyebrow: "Context",
      context_heading: "How buyers usually compare this corridor",
      enquiry_heading: "Enquire about YEIDA property",
      enquiry_text: "Share your preferred sector, category and budget.",
      faq_1_q: "Which locations does the YEIDA section cover?",
      faq_1_a:
        "The YEIDA section covers Yamuna Expressway, Greater Noida, Jewar Airport region, Dankaur, Tappal and the YEIDA sectors stored in the location directory.",
      faq_2_q: "How do I check whether a YEIDA listing is still available?",
      faq_2_a:
        "Open the listing and send an enquiry, call, or WhatsApp. Availability, pricing and documents are confirmed by the team before any visit or booking.",
      faq_3_q: "Do you publish prices and approvals for every listing?",
      faq_3_a:
        "Only information supplied for a listing is shown. Some properties may be marked price on request.",
      faq_4_q: "Can I visit a YEIDA plot or project before deciding?",
      faq_4_a:
        "Yes. Share the listing or sector you want to see, and the team will arrange a site visit based on current access and availability.",
      faq_5_q: "Which property types are listed for YEIDA and Greater Noida?",
      faq_5_a:
        "Published listings can include residential plots, flats, commercial plots, industrial plots and agricultural land, depending on what is currently published.",
      faq_6_q: "Do you help with home loans for YEIDA property?",
      faq_6_a:
        "The team can guide you on loan documentation and connect you with banking partners. Final approval and interest rates are decided by the lender.",
      faq_7_q: "What should I review before buying a plot?",
      faq_7_a:
        "Review the location, category, area, price or price-on-request status, photographs, and any project details on the listing. Ask the team for the documents that apply to that property.",
      faq_8_q: "How do I sell a property through Anupam Properties?",
      faq_8_a:
        "Use the Sell Property page to share the location, size, expected price and photographs. The team will review the requirement and contact you about the next step.",
    },
  },
  {
    id: "dholera",
    slug: "dholera",
    path: "/dholera",
    name: "Dholera",
    nav_label: "Dholera",
    show_in_nav: false,
    nav_order: 5,
    eyebrow: "Dholera",
    title: "Dholera Smart City property",
    description:
      "Browse Dholera listings and projects, then call, WhatsApp or send a requirement for a callback.",
    body: "Use this page for Dholera listings, projects and enquiries. Share the plot or project you want to discuss and the team will follow up.",
    hero_image_url: MEDIA.dholera,
    seo_title: "Dholera Property | Anupam Properties",
    seo_description: "Browse Dholera Smart City listings and projects, then enquire with Anupam Properties.",
    extras: {
      intro_heading: "See what is available, then speak with the team.",
      featured_heading: "Featured Dholera properties",
      projects_heading: "Dholera projects",
      enquiry_eyebrow: "Dholera enquiry",
      enquiry_heading: "Share a Dholera requirement",
      enquiry_text: "Tell us the plot, project or budget you want to discuss.",
      public_enabled: "false",
    },
  },
  {
    id: "projects",
    slug: "projects",
    path: "/projects",
    name: "Projects",
    nav_label: "Projects",
    show_in_nav: false,
    nav_order: 6,
    eyebrow: "Projects",
    title: "Published developments",
    description: "Browse published YEIDA and Greater Noida projects, then enquire about the development you want to discuss.",
    body: null,
    hero_image_url: MEDIA.hero,
    seo_title: "YEIDA and Greater Noida Projects | Anupam Properties",
    seo_description: "Published YEIDA and Greater Noida projects managed by Anupam Properties.",
    extras: {},
  },
  {
    id: "gallery",
    slug: "gallery",
    path: "/gallery",
    name: "Gallery",
    nav_label: "Gallery",
    show_in_nav: false,
    nav_order: 7,
    eyebrow: "Gallery",
    title: "Office and site photographs",
    description: "Browse office photographs, then open Project Photos for published development images.",
    body: null,
    hero_image_url: MEDIA.contact,
    seo_title: "Photo Gallery | Anupam Properties",
    seo_description: "Office photographs from Anupam Properties, with a separate Project Photos tab.",
    extras: {
      office_photos: "[]",
    },
  },
  {
    id: "blog",
    slug: "blog",
    path: "/blog",
    name: "Blog",
    nav_label: "Blog",
    show_in_nav: true,
    nav_order: 7,
    eyebrow: "Journal",
    title: "Blog and news",
    description: "News, market updates and buyer guides from Anupam Properties.",
    body: null,
    hero_image_url: MEDIA.contact,
    seo_title: "YEIDA and Greater Noida Property Guides | Anupam Properties",
    seo_description: "News, market updates and buyer guides from Anupam Properties.",
    extras: {},
  },
  {
    id: "contact",
    slug: "contact",
    path: "/contact",
    name: "Contact",
    nav_label: "Contact",
    show_in_nav: true,
    nav_order: 8,
    eyebrow: "Contact",
    title: "Call, WhatsApp or send a requirement",
    description: "Call, WhatsApp, or send a message. The team will get back to you.",
    body: null,
    hero_image_url: MEDIA.contact,
    seo_title: "Contact Greater Noida Property Dealer | Anupam Properties",
    seo_description: "Call, WhatsApp or visit Anupam Properties in Greater Noida or Faridabad.",
    extras: {
      info_eyebrow: "Get in touch",
      info_heading: "Contact us",
      form_heading: "Contact form",
    },
  },
  {
    id: "dholera-properties",
    slug: "dholera-properties",
    path: "/dholera/properties",
    name: "Dholera properties",
    nav_label: null,
    show_in_nav: false,
    nav_order: 9,
    eyebrow: "Dholera",
    title: "Dholera properties",
    description: "Search published Dholera listings, then call, WhatsApp or send an enquiry.",
    body: null,
    hero_image_url: MEDIA.dholera,
    seo_title: "Dholera Properties | Anupam Properties",
    seo_description: "Search published Dholera property listings and enquire with Anupam Properties.",
    extras: {},
  },
  {
    id: "dholera-projects",
    slug: "dholera-projects",
    path: "/dholera/projects",
    name: "Dholera projects",
    nav_label: null,
    show_in_nav: false,
    nav_order: 10,
    eyebrow: "Dholera",
    title: "Dholera projects",
    description: null,
    body: null,
    hero_image_url: MEDIA.dholera,
    seo_title: "Dholera Projects | Anupam Properties",
    seo_description: "Published Dholera projects from Anupam Properties.",
    extras: {},
  },
  {
    id: "site-maps",
    slug: "site-maps",
    path: "/site-maps",
    name: "Site Maps",
    nav_label: "Site Maps",
    show_in_nav: false,
    nav_order: 11,
    eyebrow: "Site Maps",
    title: "Maps for Greater Noida, Noida and YEIDA",
    description:
      "Open a map to review the office area and the main Noida corridors, then call the team if you want to discuss a listing or site visit.",
    body: null,
    hero_image_url: MEDIA.yeida,
    seo_title: "Site Maps | Anupam Properties",
    seo_description: "Open maps for Greater Noida, Noida and the YEIDA Yamuna Expressway corridor.",
    extras: {
      site_maps_json: "",
    },
  },
  {
    id: "about",
    slug: "about",
    path: "/about",
    name: "About Us",
    nav_label: "About Us",
    show_in_nav: true,
    nav_order: 5,
    eyebrow: "About Us",
    title: "A Greater Noida real estate firm you can visit.",
    description:
      "Director Saurabh Hans leads Anupam Properties. The team has worked in real estate since 2005 and along Yamuna Expressway since 2010, from the Faridabad Head Office and Greater Noida Site Office.",
    body: "Anupam Properties is directed by Saurabh Hans. The firm has worked in real estate since 2005, and the team has been dealing along Yamuna Expressway since 2010. Buyers come to the Greater Noida Site Office or Faridabad Head Office to talk through a listing, a sector map, or a selling requirement.\n\nThe website shows current YEIDA plots, Greater Noida property and related categories as they are published. Open a listing for the stored photographs, location and price, then call, WhatsApp or send an enquiry. The team confirms availability, documents and a site visit before anything is treated as booked.\n\nWork here is built around those visits. The team has closed 5,000+ deals, and still starts from the same questions: which corridor you want, what is actually published, and whether you want to buy or sell.\n\nIf you want to continue the conversation, use the contact numbers on this website or send a requirement from the Contact page.",
    hero_image_url: MEDIA.yeida,
    seo_title: "About Anupam Properties | Greater Noida and YEIDA",
    seo_description:
      "Meet Anupam Properties, directed by Saurabh Hans. Real estate since 2005, Yamuna Expressway since 2010, with offices in Faridabad and Greater Noida.",
    extras: {
      homepage_heading: "The Greater Noida team behind YEIDA.",
      homepage_text:
        "Director Saurabh Hans leads Anupam Properties. The firm has worked in real estate since 2005 and along Yamuna Expressway since 2010, helping buyers and sellers from the published Greater Noida Site Office and Faridabad Head Office.",
      image_1_url: MEDIA.contact,
      image_2_url: MEDIA.yeida,
    },
  },
];

export const PAGE_EXTRA_FIELDS: Record<string, ExtraField[]> = {
  home: [
    { key: "discovery_eyebrow", label: "Discovery eyebrow" },
    { key: "discovery_heading", label: "Discovery heading" },
    { key: "discovery_text", label: "Discovery text", multiline: true },
    { key: "discovery_cta", label: "Discovery contact link" },
    { key: "categories_eyebrow", label: "Categories eyebrow" },
    { key: "categories_heading", label: "Categories heading" },
    { key: "categories_text", label: "Categories text", multiline: true },
    { key: "featured_eyebrow", label: "Featured eyebrow" },
    { key: "featured_heading", label: "Featured heading" },
    { key: "featured_text", label: "Featured text", multiline: true },
    { key: "yeida_eyebrow", label: "YEIDA eyebrow" },
    { key: "yeida_heading", label: "YEIDA heading" },
    { key: "yeida_text", label: "YEIDA text", multiline: true },
    { key: "yeida_cta", label: "YEIDA button" },
    { key: "dholera_eyebrow", label: "Dholera eyebrow" },
    { key: "dholera_heading", label: "Dholera heading" },
    { key: "dholera_text", label: "Dholera text", multiline: true },
    { key: "dholera_cta", label: "Dholera button" },
    { key: "projects_eyebrow", label: "Projects eyebrow" },
    { key: "projects_heading", label: "Projects heading" },
    { key: "why_eyebrow", label: "Why us eyebrow" },
    { key: "why_heading", label: "Why us heading" },
    { key: "why_1_title", label: "Why us point 1 title" },
    { key: "why_1_text", label: "Why us point 1 text", multiline: true },
    { key: "why_2_title", label: "Why us point 2 title" },
    { key: "why_2_text", label: "Why us point 2 text", multiline: true },
    { key: "why_3_title", label: "Why us point 3 title" },
    { key: "why_3_text", label: "Why us point 3 text", multiline: true },
    { key: "why_text", label: "Why us closing text", multiline: true },
    { key: "journal_eyebrow", label: "Journal eyebrow" },
    { key: "journal_heading", label: "Journal heading" },
    { key: "contact_eyebrow", label: "Contact eyebrow" },
    { key: "contact_heading", label: "Contact heading" },
    { key: "contact_text", label: "Contact text", multiline: true },
  ],
  sell: [
    { key: "body_eyebrow", label: "Body eyebrow" },
    { key: "body_heading", label: "Body heading" },
  ],
  yeida: [
    { key: "categories_heading", label: "Categories heading" },
    { key: "locations_eyebrow", label: "Locations eyebrow" },
    { key: "locations_heading", label: "Locations heading" },
    { key: "locations_text", label: "Locations text", multiline: true },
    { key: "featured_heading", label: "Featured heading" },
    { key: "context_eyebrow", label: "Context eyebrow" },
    { key: "context_heading", label: "Context heading" },
    { key: "enquiry_heading", label: "Enquiry heading" },
    { key: "enquiry_text", label: "Enquiry text", multiline: true },
    { key: "faq_1_q", label: "FAQ 1 question" },
    { key: "faq_1_a", label: "FAQ 1 answer", multiline: true },
    { key: "faq_2_q", label: "FAQ 2 question" },
    { key: "faq_2_a", label: "FAQ 2 answer", multiline: true },
    { key: "faq_3_q", label: "FAQ 3 question" },
    { key: "faq_3_a", label: "FAQ 3 answer", multiline: true },
    { key: "faq_4_q", label: "FAQ 4 question" },
    { key: "faq_4_a", label: "FAQ 4 answer", multiline: true },
    { key: "faq_5_q", label: "FAQ 5 question" },
    { key: "faq_5_a", label: "FAQ 5 answer", multiline: true },
    { key: "faq_6_q", label: "FAQ 6 question" },
    { key: "faq_6_a", label: "FAQ 6 answer", multiline: true },
    { key: "faq_7_q", label: "FAQ 7 question" },
    { key: "faq_7_a", label: "FAQ 7 answer", multiline: true },
    { key: "faq_8_q", label: "FAQ 8 question" },
    { key: "faq_8_a", label: "FAQ 8 answer", multiline: true },
  ],
  dholera: [
    { key: "intro_heading", label: "Intro heading" },
    { key: "featured_heading", label: "Featured heading" },
    { key: "projects_heading", label: "Projects heading" },
    { key: "enquiry_eyebrow", label: "Enquiry eyebrow" },
    { key: "enquiry_heading", label: "Enquiry heading" },
    { key: "enquiry_text", label: "Enquiry text", multiline: true },
  ],
  contact: [
    { key: "info_eyebrow", label: "Contact info eyebrow" },
    { key: "info_heading", label: "Contact info heading" },
    { key: "form_heading", label: "Form heading" },
  ],
  about: [
    { key: "homepage_heading", label: "Homepage heading" },
    { key: "homepage_text", label: "Homepage paragraph", multiline: true },
  ],
};

export function defaultPage(slug: string) {
  return DEFAULT_PAGES.find((page) => page.slug === slug) || null;
}

export function mergePage(slug: string, stored?: Partial<SitePage> | null): SitePage {
  const fallback = defaultPage(slug);
  if (!fallback) {
    throw new Error(`Unknown page: ${slug}`);
  }
  const extras = correctDirectorNameInRecord({
    ...fallback.extras,
    ...((stored?.extras && typeof stored.extras === "object" ? stored.extras : {}) as Record<string, string>),
  });
  if (
    slug === "about" &&
    extras.homepage_heading === "The Greater Noida team behind YEIDA and Yamuna Expressway."
  ) {
    extras.homepage_heading = fallback.extras.homepage_heading;
  }
  return {
    ...fallback,
    ...stored,
    id: stored?.id || fallback.id,
    slug: fallback.slug,
    path: stored?.path || fallback.path,
    name: stored?.name || fallback.name,
    eyebrow: correctDirectorName(stored?.eyebrow ?? fallback.eyebrow),
    title: correctDirectorName(stored?.title ?? fallback.title) || fallback.title,
    description: correctDirectorName(stored?.description ?? fallback.description),
    body: correctDirectorName(stored?.body ?? fallback.body),
    seo_title: correctDirectorName(stored?.seo_title ?? fallback.seo_title),
    seo_description: correctDirectorName(stored?.seo_description ?? fallback.seo_description),
    extras,
  };
}

function correctDirectorName<T extends string | null | undefined>(value: T): T {
  if (typeof value !== "string") return value;
  return value.replaceAll("Sourav Hans", "Saurabh Hans") as T;
}

function correctDirectorNameInRecord(record: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, correctDirectorName(value) || value]),
  );
}

export function pageExtra(page: SitePage, key: string) {
  return page.extras[key] || defaultPage(page.slug)?.extras[key] || "";
}

export function pageParagraphs(value: string | null | undefined) {
  return (value || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function aboutContentImages(page: SitePage) {
  return [pageExtra(page, "image_1_url"), pageExtra(page, "image_2_url")]
    .map((url) => url.trim())
    .filter(Boolean)
    .slice(0, 2);
}

export function publicPageText(
  slug: string,
  value: string | null | undefined,
  field: "title" | "description" | "body" | "seo_title" | "seo_description",
  dholeraEnabled: boolean,
) {
  const fallback = defaultPage(slug)?.[field];
  const text = storedCopy(value || (typeof fallback === "string" ? fallback : "") || "");
  if (dholeraEnabled || !/dholera/i.test(text)) return text;
  const mappedFallback = typeof fallback === "string" ? storedCopy(fallback) : "";
  return mappedFallback && !/dholera/i.test(mappedFallback) ? mappedFallback : text;
}

export function navItemsFromPages(pages: SitePage[]) {
  const items = pages
    .filter((page) => page.show_in_nav && page.nav_label)
    .sort((a, b) => a.nav_order - b.nav_order)
    .map((page) => ({ href: page.path, label: page.nav_label as string }));
  return items.length ? items : DEFAULT_PAGES.filter((page) => page.show_in_nav && page.nav_label).map((page) => ({
    href: page.path,
    label: page.nav_label as string,
  }));
}
