import type { ReactNode } from "react";

export default function FormSection({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3 border border-line bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {help ? <p className="mt-1 text-sm text-muted">{help}</p> : null}
      </div>
      {children}
    </section>
  );
}
