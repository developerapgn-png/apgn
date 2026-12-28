import { Suspense } from "react";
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
  return (
    <Suspense fallback={<div className="h-20 bg-black" />}>
      <Header settings={settings} navItems={navItems} visitor={visitor} />
    </Suspense>
  );
}
