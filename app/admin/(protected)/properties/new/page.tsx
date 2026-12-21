import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import PropertyForm from "@/components/admin/PropertyForm";
import { requireAdmin } from "@/lib/auth";

export default function NewPropertyPage() {
  return (
    <AdminSuspense>
      <NewPropertyContent />
    </AdminSuspense>
  );
}

async function NewPropertyContent() {
  const { supabase } = await requireAdmin();
  const [{ data: markets }, { data: categories }, { data: locations }, { data: projects }] =
    await Promise.all([
      supabase.from("markets").select("*").order("sort_order"),
      supabase.from("property_categories").select("*").order("sort_order"),
      supabase.from("locations").select("*").order("sort_order"),
      supabase.from("projects").select("id, name, market_id").order("name"),
    ]);

  return (
    <div>
      <AdminPageHeader
        title="Add property"
        description="Fill the listing details in simple language. The website address is created from the title. You can add photographs before the first save."
      />
      <div className="card mt-6 p-5">
        <PropertyForm
          markets={markets || []}
          categories={categories || []}
          locations={locations || []}
          projects={projects || []}
        />
      </div>
    </div>
  );
}
