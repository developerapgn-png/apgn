import fs from "fs";
import path from "path";

const now = "2026-12-01T10:00:00.000Z";
const yeida = "11111111-1111-4111-8111-111111111111";
const dholera = "22222222-2222-4222-8222-222222222222";

const categories = [
  ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1", "residential-plots", "Residential plots", "Plotted residential land for home construction or long-term holding.", 1],
  ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2", "commercial-plots", "Commercial plots", "Commercial land for retail, office or mixed-use development.", 2],
  ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3", "flats", "Residential flats / apartments", "Apartments and flats with unit-level specifications.", 3],
  ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4", "industrial-plots", "Industrial plots", "Industrial land with usage and infrastructure details where supplied.", 4],
  ["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5", "agricultural-land", "Agricultural land", "Agricultural land parcels with verified classification details where available.", 5],
];

const yeidaLocations = [
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb001", "state", "Uttar Pradesh", "uttar-pradesh", "State for the YEIDA and Greater Noida market.", 1],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb002", "city", "Greater Noida", "greater-noida", "Greater Noida listings, projects and office visits.", 2],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb003", "city", "Yamuna Expressway", "yamuna-expressway", "The expressway corridor linking Greater Noida with the YEIDA belt.", 3],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb004", "city", "Jewar Airport region", "jewar-airport-region", "Airport-region locations around Jewar.", 4],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb005", "city", "Dankaur", "dankaur", "Dankaur is part of the wider YEIDA and Yamuna Expressway market.", 5],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb006", "city", "Tappal", "tappal", "Tappal is part of the wider YEIDA market conversation.", 6],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb007", "sector", "YEIDA Sector 18", "yeida-sector-18", "Published listings assigned to Sector 18.", 7],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb008", "sector", "YEIDA Sector 20", "yeida-sector-20", "Published listings assigned to Sector 20.", 8],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb009", "sector", "YEIDA Sector 22D", "yeida-sector-22d", "Published listings assigned to Sector 22D.", 9],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb010", "sector", "YEIDA Sector 21 / Film City", "yeida-sector-21", "Published listings assigned to Sector 21 / Film City.", 10],
  ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011", "sector", "YEIDA Sector 17", "yeida-sector-17", "Published listings assigned to Sector 17.", 11],
];

const dholeraLocations = [
  ["cccccccc-cccc-4ccc-8ccc-ccccccccc001", "state", "Gujarat", "gujarat", "State for Dholera property.", 1],
  ["cccccccc-cccc-4ccc-8ccc-ccccccccc002", "city", "Dholera", "dholera", "Dholera Smart City listings, projects and enquiries.", 2],
];

function locationRow(marketId, item) {
  const [id, kind, name, slug, summary, sort] = item;
  return {
    id,
    market_id: marketId,
    parent_id: null,
    kind,
    name,
    slug,
    summary,
    body: `${name} is listed so buyers can review published properties assigned to this location. Confirm availability, pricing and documents for each listing before making a decision.`,
    seo_title: `${name} property | Anupam Properties`,
    seo_description: `Published property listings and location information for ${name}.`,
    is_published: true,
    sort_order: sort,
    created_at: now,
    updated_at: now,
  };
}

const loc = Object.fromEntries(
  [...yeidaLocations, ...dholeraLocations].map((item) => [item[3], item[0]]),
);
const cat = Object.fromEntries(categories.map((item) => [item[1], item[0]]));

const projects = [
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddd001",
    market_id: yeida,
    location_id: loc["yeida-sector-22d"],
    name: "Sample — YEIDA Sector 22D plotted development",
    slug: "sample-yeida-sector-22d-plotted-development",
    developer_name: "Sample developer",
    description:
      "This is a sample project record so the Projects pages can be reviewed. It is not live inventory. Delete it from Admin → Projects when you no longer need the preview.",
    status: "Sample preview",
    rera_number: null,
    cover_image_url: "/media/residential-plots.jpg",
    featured: true,
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddd002",
    market_id: yeida,
    location_id: loc["greater-noida"],
    name: "Sample — Greater Noida residences",
    slug: "sample-greater-noida-residences",
    developer_name: "Sample developer",
    description:
      "Sample residential project used only to preview the project layout, gallery and enquiry path. Remove it from the admin panel after review.",
    status: "Sample preview",
    rera_number: null,
    cover_image_url: "/media/flats.jpg",
    featured: true,
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddd003",
    market_id: dholera,
    location_id: loc.dholera,
    name: "Sample — Dholera township preview",
    slug: "sample-dholera-township-preview",
    developer_name: "Sample developer",
    description:
      "Sample Dholera project for layout preview. It is not a published Anupam Properties development.",
    status: "Sample preview",
    rera_number: null,
    cover_image_url: "/media/dholera.jpg",
    featured: true,
  },
].map((project) => ({
  ...project,
  logo_url: null,
  logo_public_id: null,
  cover_image_public_id: null,
  seo_title: `${project.name} | Anupam Properties`,
  seo_description: project.description,
  publish_status: "published",
  created_at: now,
  updated_at: now,
}));

const properties = [
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeee001",
    market_id: yeida,
    category_id: cat["residential-plots"],
    location_id: loc["yeida-sector-18"],
    project_id: null,
    title: "Sample — YEIDA Sector 18 residential plot",
    slug: "sample-yeida-sector-18-residential-plot",
    short_description: "Sample residential plot listing for preview. Not live inventory.",
    description:
      "This sample listing shows how a YEIDA plot appears on the website: photographs, location, area, price and enquiry actions. Delete it from Admin → Properties after review.",
    price: 4500000,
    area_value: 200,
    area_unit: "sq. yd.",
    bedrooms: null,
    featured: true,
    image: "/media/residential-plots.jpg",
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeee002",
    market_id: yeida,
    category_id: cat.flats,
    location_id: loc["greater-noida"],
    project_id: "dddddddd-dddd-4ddd-8ddd-ddddddddd002",
    title: "Sample — Greater Noida 3 BHK apartment",
    slug: "sample-greater-noida-3bhk-apartment",
    short_description: "Sample apartment listing with bedrooms, area and gallery preview.",
    description:
      "Sample apartment record used to preview the property detail page, gallery and WhatsApp enquiry message. This is not a live Anupam Properties listing.",
    price: 8500000,
    area_value: 1650,
    area_unit: "sq. ft.",
    bedrooms: 3,
    featured: true,
    image: "/media/flats.jpg",
    specs: { bathrooms: 3, facing: "Sample only" },
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeee003",
    market_id: yeida,
    category_id: cat["commercial-plots"],
    location_id: loc["yamuna-expressway"],
    project_id: null,
    title: "Sample — Yamuna Expressway commercial plot",
    slug: "sample-yamuna-expressway-commercial-plot",
    short_description: "Sample commercial plot so search, filters and cards can be reviewed.",
    description:
      "Sample commercial listing for layout preview. Confirm real commercial inventory with the team. Delete this record from admin when testing is complete.",
    price: 12000000,
    area_value: 450,
    area_unit: "sq. m.",
    bedrooms: null,
    featured: true,
    image: "/media/commercial-cybercity.jpg",
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeee004",
    market_id: yeida,
    category_id: cat["industrial-plots"],
    location_id: loc["yeida-sector-20"],
    project_id: null,
    title: "Sample — YEIDA Sector 20 industrial plot",
    slug: "sample-yeida-sector-20-industrial-plot",
    short_description: "Sample industrial plot listing for category and featured layouts.",
    description:
      "Sample industrial listing. It is labelled Sample so it is not mistaken for live inventory.",
    price: null,
    price_on_request: true,
    area_value: 2000,
    area_unit: "sq. m.",
    bedrooms: null,
    featured: true,
    image: "/media/industrial-factory.jpg",
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeee005",
    market_id: dholera,
    category_id: cat["residential-plots"],
    location_id: loc.dholera,
    project_id: "dddddddd-dddd-4ddd-8ddd-ddddddddd003",
    title: "Sample — Dholera residential plot",
    slug: "sample-dholera-residential-plot",
    short_description: "Sample Dholera listing for the Dholera property pages.",
    description:
      "Sample Dholera plot used only for preview. Delete it from Admin → Properties after review.",
    price: 1800000,
    area_value: 250,
    area_unit: "sq. yd.",
    bedrooms: null,
    featured: true,
    image: "/media/dholera.jpg",
  },
];

const propertyRows = properties.map((item) => ({
  id: item.id,
  market_id: item.market_id,
  category_id: item.category_id,
  location_id: item.location_id,
  project_id: item.project_id,
  title: item.title,
  slug: item.slug,
  description: item.description,
  short_description: item.short_description,
  price: item.price,
  price_on_request: Boolean(item.price_on_request),
  price_visible: true,
  area_value: item.area_value,
  area_unit: item.area_unit,
  bedrooms: item.bedrooms,
  property_status: "available",
  publish_status: "published",
  featured: item.featured,
  amenities: ["Sample preview"],
  specs: item.specs || {},
  map_url: null,
  seo_title: `${item.title} | Anupam Properties`,
  seo_description: item.short_description,
  created_at: now,
  updated_at: now,
}));

const propertyImages = properties.flatMap((item, index) => [
  {
    id: `ffffffff-ffff-4fff-8fff-fffffffffff${index + 1}`,
    property_id: item.id,
    url: item.image,
    public_id: null,
    alt: item.title,
    sort_order: 0,
    is_cover: true,
    created_at: now,
  },
  {
    id: `ffffffff-ffff-4fff-8fff-aaaaaaaaaaa${index + 1}`,
    property_id: item.id,
    url: "/media/yeida.jpg",
    public_id: null,
    alt: `${item.title} gallery preview`,
    sort_order: 1,
    is_cover: false,
    created_at: now,
  },
]);

const blogs = [
  {
    id: "99999999-9999-4999-8999-999999999901",
    category_id: "88888888-8888-4888-8888-888888888801",
    market_id: yeida,
    title: "Sample — How to shortlist a YEIDA plot",
    slug: "sample-how-to-shortlist-a-yeida-plot",
    excerpt: "A sample buyer guide showing how journal articles appear on the website.",
    content:
      "This is a sample article for layout preview.\n\nWhen reviewing a YEIDA plot, ask for the location assignment, current availability, area, price basis and the documents the seller can share. Use the enquiry form or WhatsApp if you want the team to walk through a live listing.\n\nDelete this sample from Admin → Blogs after review.",
    featured_image_url: "/media/yeida.jpg",
  },
  {
    id: "99999999-9999-4999-8999-999999999902",
    category_id: "88888888-8888-4888-8888-888888888802",
    market_id: yeida,
    title: "Sample — Questions to ask before buying in Greater Noida",
    slug: "sample-questions-before-buying-in-greater-noida",
    excerpt: "Sample article used to preview the blog listing and detail pages.",
    content:
      "This sample post shows the journal layout.\n\nBefore buying, confirm the property type, location, price visibility, photographs and a site visit. Call or WhatsApp Anupam Properties with the listing name if you want a callback.\n\nThis article is sample content and can be deleted from admin.",
    featured_image_url: "/media/contact.jpg",
  },
  {
    id: "99999999-9999-4999-8999-999999999903",
    category_id: "88888888-8888-4888-8888-888888888803",
    market_id: dholera,
    title: "Sample — What to check on a Dholera listing",
    slug: "sample-what-to-check-on-a-dholera-listing",
    excerpt: "Sample Dholera article for the news section.",
    content:
      "This sample article previews Dholera journal content.\n\nCheck that the listing is assigned to Dholera, review photographs, and send an enquiry if you want current availability confirmed.\n\nDelete this sample from admin when you no longer need it.",
    featured_image_url: "/media/dholera.jpg",
  },
].map((post, index) => ({
  ...post,
  featured_image_public_id: null,
  author_name: "Anupam Properties",
  published_at: `2026-12-0${3 - index}T09:00:00.000Z`,
  publish_status: "published",
  seo_title: `${post.title} | Anupam Properties`,
  seo_description: post.excerpt,
  created_at: now,
  updated_at: now,
}));

const store = {
  markets: [
    {
      id: yeida,
      slug: "yeida",
      name: "YEIDA / Greater Noida",
      short_name: "YEIDA",
      description: "YEIDA, Yamuna Expressway, Greater Noida and the Jewar Airport region.",
      is_primary: true,
      sort_order: 1,
      created_at: now,
      updated_at: now,
    },
    {
      id: dholera,
      slug: "dholera",
      name: "Dholera",
      short_name: "Dholera",
      description: "Dholera Smart City property.",
      is_primary: false,
      sort_order: 2,
      created_at: now,
      updated_at: now,
    },
  ],
  property_categories: categories.map(([id, slug, name, description, sort_order]) => ({
    id,
    slug,
    name,
    description,
    sort_order,
    created_at: now,
    updated_at: now,
  })),
  locations: [
    ...yeidaLocations.map((item) => locationRow(yeida, item)),
    ...dholeraLocations.map((item) => locationRow(dholera, item)),
  ],
  projects,
  project_images: projects.map((project, index) => ({
    id: `77777777-7777-4777-8777-77777777770${index + 1}`,
    project_id: project.id,
    url: project.cover_image_url,
    public_id: null,
    alt: project.name,
    sort_order: 0,
    created_at: now,
  })),
  properties: propertyRows,
  property_images: propertyImages,
  blog_categories: [
    { id: "88888888-8888-4888-8888-888888888801", name: "Buyer guides", slug: "buyer-guides", created_at: now },
    { id: "88888888-8888-4888-8888-888888888802", name: "YEIDA", slug: "yeida", created_at: now },
    { id: "88888888-8888-4888-8888-888888888803", name: "Dholera", slug: "dholera", created_at: now },
    { id: "88888888-8888-4888-8888-888888888804", name: "Market updates", slug: "market-updates", created_at: now },
  ],
  blogs,
  property_enquiries: [],
  general_enquiries: [],
  seller_enquiries: [],
  enquiry_notes: [],
  private_settings: [
    {
      id: 1,
      enquiry_alert_email: "developer.apgn@gmail.com",
      updated_at: now,
    },
  ],
  site_settings: [
    {
      id: 1,
      business_name: "Anupam Properties",
      tagline: "Your Dreams, Our Mission",
      logo_url: "/logo.jpg",
      email: "anupamproperty2024@gmail.com",
      whatsapp_number: "+91 8860736000",
      phones: ["+91 8860586000", "+91 8860736000", "+91 9911576000", "+91 9911896000"],
      primary_office_label: "Greater Noida office",
      primary_office_address:
        "3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station, Greater Noida, Uttar Pradesh – 201308.",
      secondary_office_label: "Faridabad office",
      secondary_office_address: "F-74, Sector 88, Near St. Peter School, Neharpar, Greater Faridabad, Haryana.",
      primary_maps_url: null,
      secondary_maps_url: null,
      primary_maps_embed_url: null,
      secondary_maps_embed_url: null,
      social_links: {},
      business_hours: null,
      footer_text: null,
      established_year: 2005,
      updated_at: now,
    },
  ],
  profiles: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      email: "admin@anupam.properties",
      full_name: "Site Admin",
      role: "admin",
      created_at: now,
      updated_at: now,
    },
  ],
};

const dir = path.join(process.cwd(), "data");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "local-store.seed.json"), JSON.stringify(store, null, 2));
console.log("Wrote data/local-store.seed.json");
