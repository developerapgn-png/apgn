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

const BRAND_STYLES: Record<string, string> = {
  instagram:
    "border-transparent bg-[linear-gradient(45deg,#f09433_0%,#e6683c_25%,#dc2743_50%,#cc2366_75%,#bc1888_100%)] text-white hover:opacity-90",
  facebook: "border-transparent bg-[#1877f2] text-white hover:bg-[#166fe5]",
  x: "border-transparent bg-white text-black hover:bg-[#e7e7e7]",
  youtube: "border-transparent bg-[#ff0000] text-white hover:bg-[#cc0000]",
  linkedin: "border-transparent bg-[#0a66c2] text-white hover:bg-[#004182]",
  other: "border-white/20 text-white hover:border-gold hover:text-gold",
};

export default function SocialLinks({
  links,
  tone = "dark",
  labeled = false,
  branded = false,
}: {
  links: Record<string, string> | null | undefined;
  tone?: "dark" | "light";
  labeled?: boolean;
  branded?: boolean;
}) {
  const items = configuredSocialLinks(links);
  if (!items.length) return null;

  const showLabel = labeled || branded;

  return (
    <ul className={`flex flex-wrap ${showLabel ? "gap-3" : "gap-2"}`}>
      {items.map((item) => {
        const label = LABELS[item.network] || item.network;
        const brandClass = branded ? BRAND_STYLES[item.network] || BRAND_STYLES.other : null;
        return (
          <li key={item.network}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`inline-flex items-center justify-center rounded-xl border transition-colors ${
                showLabel ? "h-11 gap-2 px-3 text-sm" : "h-11 w-11"
              } ${
                brandClass
                  ? brandClass
                  : tone === "dark"
                    ? "border-white/20 text-white hover:border-gold hover:text-gold"
                    : "border-line text-foreground hover:border-gold hover:text-gold-deep"
              }`}
            >
              <SocialIcon network={item.network} className="h-4 w-4" />
              {showLabel ? <span>{label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
