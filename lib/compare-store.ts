export const COMPARE_STORAGE_KEY = "anupam-compare";
export const COMPARE_LIMIT = 3;
export const COMPARE_EVENT = "anupam-compare-change";

export type CompareItem = {
  slug: string;
  title: string;
};

export function readCompareItems(): CompareItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(COMPARE_STORAGE_KEY) || "[]") as CompareItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item?.slug && item?.title)
      .slice(0, COMPARE_LIMIT);
  } catch {
    return [];
  }
}

export function writeCompareItems(items: CompareItem[]) {
  window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(items.slice(0, COMPARE_LIMIT)));
  window.dispatchEvent(new Event(COMPARE_EVENT));
}

export function compareHref(items: CompareItem[]) {
  const slugs = items.map((item) => item.slug).join(",");
  return slugs ? `/compare?p=${encodeURIComponent(slugs)}` : "/compare";
}
