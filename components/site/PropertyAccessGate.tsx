import type { ReactNode } from "react";
import PropertyAccessForm from "@/components/site/PropertyAccessForm";
import { hasVisitorAccess } from "@/lib/visitor-access";

export default async function PropertyAccessGate({
  sourcePath,
  sourceLabel,
  propertySlug,
  propertyTitle,
  children,
}: {
  sourcePath: string;
  sourceLabel: string;
  propertySlug?: string;
  propertyTitle?: string;
  children: ReactNode;
}) {
  if (await hasVisitorAccess()) return children;
  return (
    <>
      {children}
      <PropertyAccessForm
        sourcePath={sourcePath}
        sourceLabel={sourceLabel}
        propertySlug={propertySlug}
        propertyTitle={propertyTitle}
      />
    </>
  );
}
