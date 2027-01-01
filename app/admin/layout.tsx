import type { Metadata } from "next";
import AdminFeedback from "@/components/admin/AdminFeedback";
import UnderDevelopment from "@/components/site/UnderDevelopment";

export const metadata: Metadata = {
  title: "Admin | Anupam Properties",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminFeedback>
      <UnderDevelopment />
      {children}
    </AdminFeedback>
  );
}
