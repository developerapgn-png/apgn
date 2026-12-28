import Link from "next/link";

export default function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: { href?: string; label: string }[];
  tone?: "light" | "dark";
}) {
  const muted = tone === "dark" ? "text-silver" : "text-muted";
  const current = tone === "dark" ? "text-white" : "text-foreground";
  const hover = tone === "dark" ? "hover:text-gold" : "hover:text-foreground";

  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${muted}`}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className={hover}>
                {item.label}
              </Link>
            ) : (
              <span className={`${current} line-clamp-2 max-w-[min(100%,22rem)] sm:max-w-none`}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
