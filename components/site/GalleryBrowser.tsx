"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { optimizedImageUrl } from "@/lib/image-url";
import type { GalleryItem } from "@/lib/queries";

export default function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<"all" | "property" | "project">("all");
  const [active, setActive] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.kind === filter)),
    [filter, items],
  );

  const current = active === null ? null : visible[active];

  function move(step: number) {
    if (active === null || !visible.length) return;
    setActive((active + step + visible.length) % visible.length);
  }

  if (!items.length) {
    return (
      <p className="text-sm text-muted">
        Photographs will appear here after they are uploaded on published properties and projects.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All photographs"],
            ["property", "Properties"],
            ["project", "Projects"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`btn ${filter === value ? "btn-dark" : "btn-outline"}`}
            onClick={() => {
              setFilter(value);
              setActive(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="group text-left"
            onClick={() => setActive(index)}
          >
            <span className="relative block aspect-[4/3] overflow-hidden bg-black">
              <Image
                src={optimizedImageUrl(item.url, 900)}
                alt={item.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </span>
            <span className="mt-3 block text-sm text-muted">{item.kind === "project" ? "Project" : "Property"}</span>
            <span className="mt-1 block font-medium">{item.title}</span>
          </button>
        ))}
      </div>

      {current ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center text-white"
            onClick={() => setActive(null)}
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white"
            onClick={() => move(-1)}
            aria-label="Previous photograph"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="w-full max-w-5xl">
            <div className="relative aspect-[16/10] bg-black">
              <Image
                src={optimizedImageUrl(current.url, 1600)}
                alt={current.alt}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-white">
              <p>
                {current.title}
                <span className="ml-2 text-sm text-silver">
                  {(active || 0) + 1} / {visible.length}
                </span>
              </p>
              <Link href={current.href} className="text-sm text-gold">
                Open listing
              </Link>
            </div>
          </div>
          <button
            type="button"
            className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white"
            onClick={() => move(1)}
            aria-label="Next photograph"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
