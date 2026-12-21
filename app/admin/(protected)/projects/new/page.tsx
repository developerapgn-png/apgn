import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProjectForm from "@/components/admin/ProjectForm";
import { requireAdmin } from "@/lib/auth";

export default async function NewProjectPage() {
  const { supabase } = await requireAdmin();
  const [{ data: markets }, { data: locations }] = await Promise.all([
    supabase.from("markets").select("*").order("sort_order"),
    supabase.from("locations").select("*").order("sort_order"),
  ]);
  return (
    <div>
      <AdminPageHeader
        title="Add project"
        description="Create a project page with a name, location and description. The website address is created from the project name."
      />
      <div className="card mt-6 p-5">
        <ProjectForm markets={markets || []} locations={locations || []} />
      </div>
    </div>
  );
}
