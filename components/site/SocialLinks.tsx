import { SocialIcon } from "@/components/site/BrandIcons";
import { configuredSocialLinks } from "@/lib/social";

const LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  other: "Social",
};

export default function SocialLinks({
  links,
  tone = "dark",
}: {
  links: Record<string, string> | null | undefined;
  tone?: "dark" | "light";
}) {
  const items = configuredSocialLinks(links);
  if (!items.length) return null;

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item.network}>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            aria-label={LABELS[item.network] || item.network}
            className={`inline-flex h-11 w-11 items-center justify-center border transition-colors ${
              tone === "dark"
                ? "border-white/20 text-white hover:border-gold hover:text-gold"
                : "border-line text-foreground hover:border-gold hover:text-gold-deep"
            }`}
          >
            <SocialIcon network={item.network} className="h-4 w-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
