"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export default function CollapsibleSection({
  eyebrow,
  title,
  children,
  expandLabel,
  collapseLabel,
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  expandLabel?: string;
  collapseLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggle = () => setOpen((value) => !value);
  const toggleLabel = open
    ? collapseLabel || `Collapse ${title}`
    : expandLabel || `Expand ${title}`;

  return (
    <div>
      {eyebrow ? <p className="eyebrow text-gold">{eyebrow}</p> : null}
      <div className={`flex items-start justify-between gap-4 ${eyebrow ? "mt-3" : ""}`}>
        <h2 className="headline min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={toggle}
            className="w-full text-left"
          >
            {title}
          </button>
        </h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={toggleLabel}
          onClick={toggle}
          className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/70 text-gold"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <div id={panelId} hidden={!open} className={open ? "mt-8" : undefined}>
        {children}
      </div>
    </div>
  );
}
