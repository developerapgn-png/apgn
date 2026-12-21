import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";
import { requireAdmin } from "@/lib/auth";

export default function AdminAccountPage() {
  return (
    <AdminSuspense>
      <AdminAccountContent />
    </AdminSuspense>
  );
}

async function AdminAccountContent() {
  const { profile } = await requireAdmin();

  return (
    <div>
      <AdminPageHeader
        title="Account"
        description="Change the admin password from here. Use a password that only the website owners know, then keep it private."
      />
      <ChangePasswordForm email={profile.email || "admin@anupam.properties"} />
    </div>
  );
}
