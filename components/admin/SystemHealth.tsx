import Link from "next/link";

type HealthItem = {
  label: string;
  status: string;
  detail: string;
  ready: boolean;
  href?: string;
};

export default function SystemHealth({
  items,
}: {
  items: HealthItem[];
}) {
  const readyCount = items.filter((item) => item.ready).length;
  const allReady = readyCount === items.length;

  return (
    <section className="bg-black px-5 py-5 text-white">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Website</p>
          <h2 className="mt-1 text-xl font-semibold">Is everything working?</h2>
        </div>
        <p className={`text-sm ${allReady ? "text-gold" : "text-silver"}`}>
          {allReady ? "Everything looks ready" : `${readyCount} of ${items.length} checks ready`}
        </p>
      </div>
      <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
        {items.map((item) => (
          <li key={item.label} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              {item.href ? (
                <Link href={item.href} className="text-sm font-medium hover:text-gold">
                  {item.label}
                </Link>
              ) : (
                <p className="text-sm font-medium">{item.label}</p>
              )}
              <p className="mt-0.5 text-xs text-silver">{item.detail}</p>
            </div>
            <span className={`inline-flex items-center gap-2 text-xs uppercase tracking-wide ${item.ready ? "text-gold" : "text-silver"}`}>
              <span className={`h-2 w-2 rounded-full ${item.ready ? "bg-gold" : "bg-silver"}`} />
              {item.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
