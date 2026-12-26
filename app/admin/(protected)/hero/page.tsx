import Link from "next/link";
import AdminHowTo from "@/components/admin/AdminHowTo";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import HomepageHeroManager from "@/components/admin/HomepageHeroManager";
import { requireAdmin } from "@/lib/auth";
import { homepageHeroUrl } from "@/lib/media";
import { mergePage } from "@/lib/pages";

export default function AdminHomepageHeroPage() {
  return (
    <AdminSuspense>
      <AdminHomepageHeroContent />
    </AdminSuspense>
  );
}

async function AdminHomepageHeroContent() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_pages").select("*").eq("slug", "home").maybeSingle();
  const page = mergePage("home", data);

  return (
    <div>
      <AdminPageHeader
        title="Homepage photo"
        description="Change, crop or remove the large photograph at the top of the homepage."
        extra={
          <Link href="/" className="btn btn-outline">
            View homepage
          </Link>
        }
      />
      <div className="mt-4">
        <AdminHowTo
          steps={[
            "Click Choose photograph and pick a picture from this computer.",
            "Drag and zoom to crop the picture, then click Save cropped photo.",
            "Click Delete photo to restore the default homepage picture.",
          ]}
        />
      </div>
      <HomepageHeroManager currentUrl={homepageHeroUrl(page.hero_image_url)} />
    </div>
  );
}
