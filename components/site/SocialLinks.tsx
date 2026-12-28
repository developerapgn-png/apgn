import type { ReactNode } from "react";
import { SocialAppIcon } from "@/components/site/BrandIcons";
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
  labeled = false,
  children,
}: {
  links: Record<string, string> | null | undefined;
  tone?: "dark" | "light";
  labeled?: boolean;
  branded?: boolean;
  children?: ReactNode;
}) {
  const items = configuredSocialLinks(links);
  if (!items.length && !children) return null;

  return (
    <ul className={`flex flex-wrap items-center ${labeled ? "gap-3" : "gap-2.5"}`}>
      {items.map((item) => {
        const label = LABELS[item.network] || item.network;
        return (
          <li key={item.network}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`inline-flex items-center ${labeled ? "gap-2.5" : ""}`}
            >
              <SocialAppIcon network={item.network} size={labeled ? 32 : 36} />
              {labeled ? <span className="text-sm">{label}</span> : null}
            </a>
          </li>
        );
      })}
      {children}
    </ul>
  );
}
