import "server-only";
import { cookies } from "next/headers";
import { getPublishedPropertiesBySlugs } from "@/lib/queries";
import { readVisitorAccessToken, VISITOR_ACCESS_COOKIE } from "@/lib/visitor-access";
import { readFavoriteSlugs } from "@/lib/visitor-favorites";
import { getVisitorLeadById } from "@/lib/visitor-leads";
import { io } from "next/cache";

export type VisitorProfile = {
  name: string;
  email: string;
  phone: string;
  favorites: { slug: string; title: string; location: string | null }[];
};

export async function getVisitorProfile(): Promise<VisitorProfile | null> {
  await io();
  const cookieStore = await cookies();
  const token = readVisitorAccessToken(cookieStore.get(VISITOR_ACCESS_COOKIE)?.value);
  if (!token) return null;
  const lead = await getVisitorLeadById(token.id);
  if (!lead) return null;
  const slugs = await readFavoriteSlugs();
  const properties = slugs.length ? await getPublishedPropertiesBySlugs(slugs) : [];
  return {
    name: lead.name,
    email: lead.email || "",
    phone: lead.phone,
    favorites: properties.map((property) => ({
      slug: property.slug,
      title: property.title,
      location: property.locations?.name || null,
    })),
  };
}
