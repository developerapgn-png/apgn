"use client";

import { useEffect, useRef, useState } from "react";
import { slugify } from "@/lib/format";

export default function SlugField({
  sourceName,
  defaultValue,
  prefix,
}: {
  sourceName: string;
  defaultValue?: string;
  prefix: string;
}) {
  const [slug, setSlug] = useState(defaultValue || "");
  const [manual, setManual] = useState(Boolean(defaultValue));
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = wrapRef.current?.closest("form");
    const source = form?.elements.namedItem(sourceName);
    if (!(source instanceof HTMLInputElement)) return;

    const sync = () => {
      if (!manual) setSlug(slugify(source.value));
    };
    sync();
    source.addEventListener("input", sync);
    return () => source.removeEventListener("input", sync);
  }, [manual, sourceName]);

  return (
    <div ref={wrapRef}>
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Website address</span>
        <button
          type="button"
          className="text-xs text-gold-deep"
          onClick={() => setManual((value) => !value)}
        >
          {manual ? "Auto-create from title" : "Edit address"}
        </button>
      </div>
      <input type="hidden" name="slug" value={slug} />
      <input
        className="field"
        value={slug}
        readOnly={!manual}
        onChange={(event) => {
          setManual(true);
          setSlug(slugify(event.target.value) || event.target.value);
        }}
        aria-label="Website address"
      />
      <p className="mt-1 text-xs text-muted">
        This is created automatically. Public link: {prefix}
        {slug || "your-title"}
      </p>
    </div>
  );
}
