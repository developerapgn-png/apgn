import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_MEDIA, MEDIA } from "@/lib/media";
import type { Category } from "@/lib/types";

export type CategoryShowcaseItem = Category & { href: string };

function categoryImage(slug: string) {
  return CATEGORY_MEDIA[slug] || MEDIA.hero;
}

export default function CategoryShowcase({
  categories,
}: {
  categories: CategoryShowcaseItem[];
}) {
  if (!categories.length) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      {categories.map((category, index) => (
        <Link
          key={category.slug}
          href={category.href}
          className={`group relative isolate flex min-h-[300px] overflow-hidden bg-black text-white sm:min-h-[340px] ${
            index < 2 ? "xl:col-span-3 xl:min-h-[420px]" : "xl:col-span-2 xl:min-h-[360px]"
          }`}
        >
          <Image
            src={categoryImage(category.slug)}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
          <span className="relative mt-auto flex w-full flex-col p-5">
            <span className="text-xs text-gold">0{index + 1}</span>
            <span className="mt-2 text-xl font-medium leading-snug">{category.name}</span>
            <span className="mt-2 line-clamp-3 text-sm leading-6 text-[#e4ddd0]">
              {category.description || "Open this category to review published listings."}
            </span>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold">
              View listings <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
