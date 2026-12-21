export const SOCIAL_NETWORKS = [
  "instagram",
  "facebook",
  "x",
  "youtube",
  "linkedin",
  "other",
] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

export function isHttpUrl(value: string | null | undefined) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function configuredSocialLinks(links: Record<string, string> | null | undefined) {
  return SOCIAL_NETWORKS.flatMap((network) => {
    const url = links?.[network]?.trim();
    return url && isHttpUrl(url) ? [{ network, url }] : [];
  });
}
