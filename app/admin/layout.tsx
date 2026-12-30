import type { Metadata } from "next";
import AdminFeedback from "@/components/admin/AdminFeedback";

export const metadata: Metadata = {
  title: "Admin | Anupam Properties",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminFeedback>{children}</AdminFeedback>;
}
