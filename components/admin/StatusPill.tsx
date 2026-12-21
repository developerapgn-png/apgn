import { statusLabel } from "@/lib/format";

const TONES: Record<string, string> = {
  published: "bg-green-100 text-green-900",
  draft: "bg-soft text-muted",
  available: "bg-green-100 text-green-900",
  upcoming: "bg-amber-100 text-amber-900",
  reserved: "bg-amber-100 text-amber-900",
  sold: "bg-neutral-200 text-neutral-800",
  new: "bg-gold/30 text-black",
  contacted: "bg-sky-100 text-sky-900",
  interested: "bg-green-100 text-green-900",
  follow_up: "bg-amber-100 text-amber-900",
  closed: "bg-neutral-200 text-neutral-800",
};

const LABELS: Record<string, string> = {
  published: "On website",
  draft: "Draft",
  follow_up: "Follow-up",
};

export default function StatusPill({ value }: { value: string }) {
  return (
    <span className={`inline-flex px-2 py-0.5 text-xs font-medium ${TONES[value] || "bg-soft text-muted"}`}>
      {LABELS[value] || statusLabel(value)}
    </span>
  );
}
