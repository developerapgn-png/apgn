import Image from "next/image";
import Breadcrumbs from "@/components/site/Breadcrumbs";

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  crumbs,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  crumbs: { href?: string; label: string }[];
}) {
  return (
    <section className="relative overflow-hidden bg-black text-white">
      {image ? (
        <div className="absolute inset-0">
          <Image src={image} alt="" fill className="object-cover opacity-50" sizes="100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(196,163,90,0.18),transparent_42%)]" />
      )}
      <div className="container-wide relative py-16 md:py-24">
        <Breadcrumbs items={crumbs} tone="dark" />
        {eyebrow ? <p className="eyebrow mt-8 text-gold">{eyebrow}</p> : null}
        <h1 className="headline mt-3 max-w-4xl">{title}</h1>
        {description ? <p className="mt-4 max-w-2xl text-base leading-7 text-[#e8e2d6]">{description}</p> : null}
      </div>
    </section>
  );
}
