import Image from "next/image";
import Breadcrumbs from "@/components/site/Breadcrumbs";

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  crumbs,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  crumbs: { href?: string; label: string }[];
  compact?: boolean;
}) {
  return (
    <section className="relative -mt-20 overflow-hidden bg-black text-white">
      {image ? (
        <div className="absolute inset-0">
          <Image src={image} alt="" fill className="object-cover" sizes="100vw" preload fetchPriority="high" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_22_22_/_0.58)_0%,rgb(22_22_22_/_0.28)_48%,rgb(22_22_22_/_0.12)_100%)]" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(196,163,90,0.18),transparent_42%)]" />
      )}
      <div
        className={
          compact
            ? "container-wide relative pb-6 pt-28 sm:pb-8 sm:pt-32 md:pb-10 md:pt-36"
            : "container-wide relative pb-10 pt-32 sm:pb-16 sm:pt-36 md:pb-24 md:pt-44"
        }
      >
        <Breadcrumbs items={crumbs} tone="dark" />
        {eyebrow ? <p className={`eyebrow text-gold ${compact ? "mt-4" : "mt-8"}`}>{eyebrow}</p> : null}
        <h1 className="headline mt-3 max-w-4xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#e8e2d6] sm:text-base sm:leading-7">{description}</p>
        ) : null}
      </div>
    </section>
  );
}
