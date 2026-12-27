import Header from "@/components/site/Header";
import { getVisitorProfile } from "@/lib/visitor-profile";
import type { SiteSettings } from "@/lib/types";

export default async function SiteHeader({
  settings,
  navItems,
}: {
  settings: SiteSettings;
  navItems: { href: string; label: string }[];
}) {
  const visitor = await getVisitorProfile();
  return <Header settings={settings} navItems={navItems} visitor={visitor} />;
}
