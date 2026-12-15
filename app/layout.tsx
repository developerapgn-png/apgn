import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anupam Properties | Greater Noida — Coming Soon",
  description:
    "Anupam Properties | Greater Noida — premium real estate. Our new website is coming soon.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
