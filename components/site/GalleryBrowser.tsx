"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { optimizedImageUrl } from "@/lib/image-url";
import type { GalleryCategory } from "@/lib/office-gallery";
import type { GalleryItem } from "@/lib/queries";

type GalleryGroup = {
  id: string;
  name: string;
  items: GalleryItem[];
};

function photoCaption(item: GalleryItem) {
  const title = item.title.trim();
  if (!title) return null;
  if (/^(photograph|office photograph|office photo)$/i.test(title)) return null;
  if (item.categoryName && title.toLowerCase() === item.categoryName.toLowerCase()) return null;
  return title;
}

function groupsFromItems(items: GalleryItem[], categories: GalleryCategory[]): GalleryGroup[] {
  const groups: GalleryGroup[] = [];

  for (const category of categories) {
    const grouped = items.filter((item) => item.categoryId === category.id);
    if (grouped.length) groups.push({ id: category.id, name: category.name, items: grouped });
  }

  const assigned = new Set(groups.flatMap((group) => group.items.map((item) => item.id)));
  const uncategorized = items.filter((item) => item.kind !== "project" && !assigned.has(item.id));
  if (uncategorized.length) {
    groups.push({
      id: "__other",
      name: groups.length ? "Other photographs" : "Photographs",
      items: uncategorized,
    });
  }

  const projects = items.filter((item) => item.kind === "project");
  if (projects.length) {
    groups.push({ id: "__projects", name: "Projects", items: projects });
  }

  return groups;
}

export default function GalleryBrowser({
  items,
  categories = [],
}: {
  items: GalleryItem[];
  categories?: GalleryCategory[];
}) {
  const groups = useMemo(() => groupsFromItems(items, categories), [categories, items]);
  const defaultGroupId = groups.find((group) => group.id !== "__projects" && group.id !== "__other")?.id || groups[0]?.id || "";
  const [filter, setFilter] = useState(defaultGroupId);
  const [active, setActive] = useState<number | null>(null);

  const visible = useMemo(() => {
    const group = groups.find((item) => item.id === filter);
    return group?.items || groups[0]?.items || [];
  }, [filter, groups]);

  const current = active === null ? null : visible[active];
  const activeGroup = groups.find((group) => group.id === filter) || groups[0];
  const showCategoryUi = groups.some((group) => group.id !== "__other" && group.id !== "__projects") || groups.length > 1;

  function move(step: number) {
    if (active === null || !visible.length) return;
    setActive((active + step + visible.length) % visible.length);
  }

  useEffect(() => {
    if (groups.length && !groups.some((group) => group.id === filter) && defaultGroupId) {
      setFilter(defaultGroupId);
      setActive(null);
    }
  }, [defaultGroupId, filter, groups]);

  useEffect(() => {
    if (active === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") {
        setActive((currentIndex) =>
          currentIndex === null ? currentIndex : (currentIndex - 1 + visible.length) % visible.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActive((currentIndex) =>
          currentIndex === null ? currentIndex : (currentIndex + 1) % visible.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, visible.length]);

  if (!items.length) {
    return <p className="text-sm text-muted">Photographs will appear here after they are uploaded.</p>;
  }

  return (
    <div>
      {showCategoryUi ? (
        <div className="flex flex-wrap gap-2">
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              className={`btn w-full sm:w-auto ${filter === group.id ? "btn-dark" : "btn-outline"}`}
              onClick={() => {
                setFilter(group.id);
                setActive(null);
              }}
            >
              {group.name}
            </button>
          ))}
        </div>
      ) : null}

      {showCategoryUi && activeGroup ? (
        <h2 className="headline mt-8">{activeGroup.name}</h2>
      ) : null}

      {visible.length ? (
        <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${showCategoryUi ? "mt-6" : ""}`}>
          {visible.map((item, index) => {
            const caption = photoCaption(item);
            return (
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
                {caption ? <span className="block px-4 py-3 font-medium leading-6">{caption}</span> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Photographs will appear here after they are uploaded.</p>
      )}

      {current ? (
        <div
          className="gallery-lightbox fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          role="dialog"
          aria-modal="true"
          aria-label={photoCaption(current) || current.categoryName || "Photograph"}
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
              <div>
                {current.categoryName ? (
                  <p className="text-sm uppercase tracking-wide text-gold">{current.categoryName}</p>
                ) : null}
                <p>
                  {photoCaption(current) ? <span>{photoCaption(current)} </span> : null}
                  <span className="text-sm text-silver">
                    {(active || 0) + 1} / {visible.length}
                  </span>
                </p>
              </div>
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
