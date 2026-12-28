"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  COMPARE_EVENT,
  compareHref,
  readCompareItems,
  writeCompareItems,
  type CompareItem,
} from "@/lib/compare-store";

export default function CompareTray() {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(readCompareItems());
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("compare-tray-open", items.length > 0);
    return () => document.body.classList.remove("compare-tray-open");
  }, [items.length]);

  if (!items.length) return null;

  return (
    <div className="fixed inset-x-0 bottom-[4.25rem] z-40 px-3 xl:bottom-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 rounded-xl border border-line bg-white p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">Compare {items.length} {items.length === 1 ? "property" : "properties"}</p>
          <p className="mt-1 truncate text-sm text-muted">{items.map((item) => item.title).join(" · ")}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="btn btn-outline min-h-10 flex-1 px-3 sm:flex-none" onClick={() => writeCompareItems([])}>
            Clear
          </button>
          <Link href={compareHref(items)} className="btn btn-gold min-h-10 flex-1 px-3 sm:flex-none">
            {items.length < 2 ? "Add one more" : "Compare now"}
          </Link>
        </div>
      </div>
    </div>
  );
}
