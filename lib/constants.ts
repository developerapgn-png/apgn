import type { SiteSettings } from "@/lib/types";

export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Buy Property" },
  { href: "/sell", label: "Sell Property" },
  { href: "/consultation", label: "Real Estate Consultation" },
  { href: "/yeida", label: "YEIDA" },
  { href: "/dholera", label: "Dholera" },
  { href: "/projects", label: "Projects" },
  { href: "/site-maps", label: "Site Maps" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

export const CATEGORY_SLUGS = [
  "residential-plots",
  "commercial-plots",
  "flats",
  "industrial-plots",
  "agricultural-land",
] as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  business_name: "Anupam Properties",
  tagline: "Your Dreams, Our Mission",
  logo_url: "/brand-logo-white.png",
  email: "anupamproperty2024@gmail.com",
  whatsapp_number: "+91 8860736000",
  phones: [
    "+91 9911896000",
    "+91 8860736000",
    "+91 9911576000",
    "+91 8860586000",
  ],
  primary_office_label: "Greater Noida office",
  primary_office_address:
    "3rd Floor, 305, Harsha Mall, Alpha-1 Commercial Belt, Near Alpha-1 Metro Station, Greater Noida, Uttar Pradesh – 201308.",
  secondary_office_label: "Faridabad office",
  secondary_office_address:
    "F-74, Sector 88, Near St. Peter School, Neharpar, Greater Faridabad, Haryana.",
  primary_maps_url: null,
  secondary_maps_url: null,
  primary_maps_embed_url: null,
  secondary_maps_embed_url: null,
  social_links: {},
  business_hours: "10AM-6 PM",
  footer_text: null,
  established_year: 2005,
};

export const DEFAULT_ENQUIRY_ALERT_EMAIL = "developer.apgn@gmail.com";

export const PAGE_SIZE = 8;

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "interested",
  "follow_up",
  "closed",
] as const;

export const PROPERTY_STATUSES = [
  "available",
  "upcoming",
  "reserved",
  "sold",
] as const;
