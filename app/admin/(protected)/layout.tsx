import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { hasSupabaseEnv } from "@/lib/env";
import { getSampleContent } from "@/lib/sample-content";
import { countNewVisitorLeads } from "@/lib/visitor-leads";

export const instant = false;

function AdminLayoutFallback() {
  return (
    <div className="admin-shell min-h-dvh bg-background lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-0 z-30 bg-black text-white lg:h-dvh lg:overflow-hidden">
        <div className="bg-black px-4 py-3 lg:px-5 lg:py-6">
          <p className="text-lg font-semibold">Anupam Properties Admin</p>
          <p className="mt-1 text-xs text-silver">Choose a menu item on the left</p>
        </div>
      </aside>
      <div className="min-w-0 p-4 sm:p-6">
        <p className="text-sm text-muted">Loading admin...</p>
      </div>
    </div>
  );
}

async function ProtectedAdminContent({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireAdmin();
  const [propertyEnquiries, generalEnquiries, sellerEnquiries, sampleContent, newLeads] = await Promise.all([
    supabase.from("property_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("general_enquiries").select("id, subject").eq("status", "new"),
    supabase.from("seller_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    getSampleContent(supabase),
    countNewVisitorLeads(supabase),
  ]);
  const newGeneral = ((generalEnquiries.data || []) as { subject?: string | null }[]).filter(
    (item) => !String(item.subject || "").startsWith("Lead · "),
  ).length;
  const newEnquiries =
    (propertyEnquiries.count || 0) + newGeneral + (sellerEnquiries.count || 0);

  return (
    <div className="admin-shell min-h-dvh bg-background lg:grid lg:grid-cols-[280px_1fr]">
      <AdminNav newEnquiries={newEnquiries} newLeads={newLeads} showTools={sampleContent.total > 0} />
      <div className="min-w-0 p-4 sm:p-6">
        {!hasSupabaseEnv() ? (
          <p className="mb-4 border border-line bg-card px-4 py-3 text-sm">
            Local preview is active. You can control listings, projects, articles, locations, categories,
            website pages, navigation, settings and enquiries from this panel.
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  );
}
