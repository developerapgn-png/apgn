import { Suspense, type ReactNode } from "react";

export default function AdminSuspense({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
      {children}
    </Suspense>
  );
}
