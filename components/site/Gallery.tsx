"use client";

import Image from "next/image";
import { useState } from "react";
import { optimizedImageUrl } from "@/lib/image-url";

export default function Gallery({
  images,
  title,
}: {
  images: { url: string; alt?: string | null }[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-xl bg-black text-silver">
        Photographs will appear here once uploaded.
      </div>
    );
  }

  const current = images[active] || images[0];

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black">
        <Image
          src={optimizedImageUrl(current.url, 1400)}
          alt={current.alt || title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 70vw"
          priority
        />
        <p className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-2 py-1 text-xs text-white">
          {active + 1} / {images.length}
        </p>
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border ${
                index === active ? "border-gold" : "border-line"
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={optimizedImageUrl(image.url, 240)}
                alt={image.alt || `${title} photograph ${index + 1}`}
                fill
                className="object-cover"
                sizes="96px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
