import type { ReactNode } from "react";
import Link from "next/link";

export default function AdminPageHeader({
  title,
  description,
  actionHref,
  actionLabel,
  extra,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {extra}
        {actionHref && actionLabel ? (
          <Link href={actionHref} className="btn btn-gold">
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
