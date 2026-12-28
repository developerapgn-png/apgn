"use client";

import { Handshake, Landmark, Route } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { COMPANY_STATS, type CompanyStat } from "@/lib/stats";

const ICONS = {
  deals: Handshake,
  established: Landmark,
  expressway: Route,
} as const;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function formatStat(stat: CompanyStat, value: number) {
  const digits = stat.locale ? value.toLocaleString("en-IN") : String(value);
  return `${digits}${stat.suffix}`;
}

function useCountUp(end: number, active: boolean, duration = 1800) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setValue(end);
      return;
    }

    let frame = 0;
    let start: number | null = null;
    const tick = (time: number) => {
      if (start == null) start = time;
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(end * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
      else setValue(end);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, duration, end]);

  return value;
}

function StatCard({
  stat,
  active,
  selected,
  interactive,
  onSelect,
}: {
  stat: CompanyStat;
  active: boolean;
  selected: boolean;
  interactive: boolean;
  onSelect: () => void;
}) {
  const value = useCountUp(stat.end, active);
  const Icon = ICONS[stat.id];

  return (
    <article
      className={`stat-card ${selected ? "is-active" : ""} ${interactive ? "stat-card-interactive" : ""}`}
      {...(interactive
        ? {
            role: "button",
            tabIndex: 0,
            "aria-pressed": selected,
            onClick: onSelect,
            onFocus: onSelect,
            onMouseEnter: onSelect,
            onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect();
              }
            },
          }
        : {})}
    >
      <span className="stat-card-glow" aria-hidden="true" />
      <span className="stat-card-icon">
        <Icon className="h-4 w-4" />
      </span>
      <p className="stat-card-value">{formatStat(stat, value)}</p>
      <p className="stat-card-label">{stat.label}</p>
      <span className="stat-card-meter" aria-hidden="true">
        <span className={active ? "is-on" : ""} />
      </span>
      <p className={`stat-card-hint ${interactive && selected ? "is-open" : ""}`}>{stat.hint}</p>
    </article>
  );
}

export default function AnimatedStats({
  interactive = false,
  className = "",
}: {
  interactive?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [selected, setSelected] = useState<string | null>(interactive ? COMPANY_STATS[0].id : null);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={`grid gap-3 min-[520px]:grid-cols-3 sm:gap-4 ${className}`.trim()}
    >
      {COMPANY_STATS.map((stat) => (
        <StatCard
          key={stat.id}
          stat={stat}
          active={inView}
          selected={interactive ? selected === stat.id : inView}
          interactive={interactive}
          onSelect={() => setSelected(stat.id)}
        />
      ))}
    </div>
  );
}
