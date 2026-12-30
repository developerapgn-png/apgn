"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { optimizedImageUrl } from "@/lib/image-url";
import type { GalleryItem } from "@/lib/queries";

export default function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? null : items[active];

  function move(step: number) {
    if (active === null || !items.length) return;
    setActive((active + step + items.length) % items.length);
  }

  useEffect(() => {
    if (active === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") {
        setActive((currentIndex) =>
          currentIndex === null ? currentIndex : (currentIndex - 1 + items.length) % items.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActive((currentIndex) =>
          currentIndex === null ? currentIndex : (currentIndex + 1) % items.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, items.length]);

  if (!items.length) {
    return <p className="text-sm text-muted">Photographs will appear here after they are uploaded.</p>;
  }

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="group overflow-hidden rounded-xl border border-line bg-white text-left"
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
            {item.title ? (
              <span className="block px-4 py-3 font-medium leading-6">{item.title}</span>
            ) : null}
          </button>
        ))}
      </div>

      {current ? (
        <div
          className="gallery-lightbox fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            className="gallery-lightbox-close absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center border border-white text-white sm:right-4 sm:top-4"
            onClick={() => setActive(null)}
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="gallery-lightbox-nav gallery-lightbox-prev absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white bg-black text-white"
            onClick={(event) => {
              event.stopPropagation();
              move(-1);
            }}
            aria-label="Previous photograph"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div
            className="flex w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Native image keeps the opener reliable for local and Cloudinary files. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizedImageUrl(current.url, 1600)}
              alt={current.alt}
              className="gallery-lightbox-image max-w-full object-contain"
              style={{ maxHeight: "74vh", width: "auto" }}
            />
            <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-3 text-white">
              <p>
                {current.title}
                <span className="ml-2 text-sm text-silver">
                  {(active || 0) + 1} / {items.length}
                </span>
              </p>
              {current.href ? (
                <Link href={current.href} className="text-sm text-gold">
                  Open project
                </Link>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            className="gallery-lightbox-nav gallery-lightbox-next absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white bg-black text-white"
            onClick={(event) => {
              event.stopPropagation();
              move(1);
            }}
            aria-label="Next photograph"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
