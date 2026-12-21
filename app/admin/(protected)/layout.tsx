import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { hasSupabaseEnv } from "@/lib/env";

export const instant = false;

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase } = await requireAdmin();
  const [propertyEnquiries, generalEnquiries, sellerEnquiries] = await Promise.all([
    supabase.from("property_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("general_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("seller_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  const newEnquiries =
    (propertyEnquiries.count || 0) + (generalEnquiries.count || 0) + (sellerEnquiries.count || 0);

  return (
    <div className="admin-shell min-h-dvh bg-background lg:grid lg:grid-cols-[280px_1fr]">
      <AdminNav newEnquiries={newEnquiries} />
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
