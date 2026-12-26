export default function AdminHowTo({
  steps,
}: {
  steps: string[];
}) {
  return (
    <div className="border border-line bg-white px-4 py-3">
      <p className="text-sm font-medium">How to use this page</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
