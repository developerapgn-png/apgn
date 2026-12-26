"use client";

import { useEffect, useState } from "react";
import {
  COMPARE_EVENT,
  COMPARE_LIMIT,
  compareHref,
  readCompareItems,
  writeCompareItems,
} from "@/lib/compare-store";

export default function CompareButton({
  slug,
  title,
  className = "btn btn-outline text-foreground",
  refreshCompare = false,
  compact = false,
}: {
  slug: string;
  title: string;
  className?: string;
  refreshCompare?: boolean;
  compact?: boolean;
}) {
  const [selected, setSelected] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => {
      const items = readCompareItems();
      setSelected(items.some((item) => item.slug === slug));
      setFull(items.length >= COMPARE_LIMIT);
    };
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const items = readCompareItems();
        let next = items;
        if (items.some((item) => item.slug === slug)) {
          next = items.filter((item) => item.slug !== slug);
          writeCompareItems(next);
        } else if (items.length < COMPARE_LIMIT) {
          next = [...items, { slug, title }];
          writeCompareItems(next);
        } else {
          return;
        }
        if (refreshCompare) window.location.assign(compareHref(next));
      }}
    >
      {selected
        ? compact
          ? "Remove compare"
          : "Remove from compare"
        : full
          ? compact
            ? "Compare full"
            : `Compare list full (${COMPARE_LIMIT})`
          : compact
            ? "Compare"
            : "Add to compare"}
    </button>
  );
}

export function CompareNowLink({ className = "btn btn-gold" }: { className?: string }) {
  const [href, setHref] = useState("/compare");
  useEffect(() => {
    const sync = () => setHref(compareHref(readCompareItems()));
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, []);
  return (
    <a href={href} className={className}>
      Compare properties
    </a>
  );
}
