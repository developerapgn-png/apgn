"use client";

import { useEffect } from "react";
import { writeCompareItems, type CompareItem } from "@/lib/compare-store";

export default function CompareSync({ items }: { items: CompareItem[] }) {
  const signature = items.map((item) => `${item.slug}:${item.title}`).join("|");

  useEffect(() => {
    if (items.length) writeCompareItems(items);
    // Keep URL-selected listings in local storage without rewriting on every parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  return null;
}
