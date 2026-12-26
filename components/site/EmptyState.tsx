import Link from "next/link";

export default function EmptyState({
  title,
  description,
  actionHref = "/contact",
  actionLabel = "Send an enquiry",
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-black px-6 py-14 text-white md:px-12 md:py-20">
      <div className="absolute inset-y-0 left-0 w-1 bg-gold" />
      <p className="eyebrow text-gold">Inventory</p>
      <h2 className="headline mt-4 max-w-2xl">{title}</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-[#d8d2c6] md:text-base">{description}</p>
      <Link href={actionHref} className="btn btn-gold mt-8">
        {actionLabel}
      </Link>
    </div>
  );
}
