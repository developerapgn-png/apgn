import type { ReactNode } from "react";

export default function FormSection({
  title,
  help,
  step,
  children,
}: {
  title: string;
  help?: string;
  step?: number;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3 border border-line bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold">
          {step ? <span className="mr-2 text-gold-deep">{step}.</span> : null}
          {title}
        </h2>
        {help ? <p className="mt-1 text-sm text-muted">{help}</p> : null}
      </div>
      {children}
    </section>
  );
}
