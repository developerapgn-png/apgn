export const SERVICE_LINKS = [
  { href: "/properties", label: "Buy Property" },
  { href: "/sell", label: "Sell Property" },
  { href: "/consultation", label: "Real Estate Consultation" },
] as const;

export const SITE_MAPS_LINK = { href: "/site-maps", label: "Site Maps" } as const;
export const GALLERY_LINK = { href: "/gallery", label: "Gallery" } as const;

export const EXTRA_NAV_LINKS = [SITE_MAPS_LINK, GALLERY_LINK] as const;

export type NavLink = { href: string; label: string };

export type PublicNavItem = NavLink & {
  children?: readonly NavLink[];
};

const SERVICE_HREFS = new Set<string>(SERVICE_LINKS.map((item) => item.href));
const SKIP_NAV_HREFS = new Set(["/", "/contact", "/blog", "/gallery", "/noida-maps", "/site-maps"]);

export function buildPublicNav(navItems: NavLink[]): PublicNavItem[] {
  const items: PublicNavItem[] = [];
  const home = navItems.find((item) => item.href === "/");
  if (home) items.push(home);

  items.push({
    href: "/properties",
    label: "Services",
    children: SERVICE_LINKS,
  });

  for (const item of navItems) {
    if (SKIP_NAV_HREFS.has(item.href) || SERVICE_HREFS.has(item.href)) {
      continue;
    }
    items.push(item);
    if (item.href === "/projects") {
      items.push(SITE_MAPS_LINK);
      items.push(GALLERY_LINK);
    }
  }

  if (!items.some((item) => item.href === SITE_MAPS_LINK.href)) items.push(SITE_MAPS_LINK);
  if (!items.some((item) => item.href === GALLERY_LINK.href)) items.push(GALLERY_LINK);

  const blog = navItems.find((item) => item.href === "/blog");
  if (blog) items.push(blog);

  const contact = navItems.find((item) => item.href === "/contact") || { href: "/contact", label: "Contact" };
  items.push(contact);
  return items;
}

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
