import AdminHowTo from "@/components/admin/AdminHowTo";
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
        title="Password"
        description="Change the admin login password here. Use a password that only the website owners know, then keep it private."
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Type the new password twice.",
            "Save it, then use the new password the next time you sign in.",
          ]}
        />
      </div>
      <ChangePasswordForm email={profile.email || "admin@anupam.properties"} />
    </div>
  );
}
