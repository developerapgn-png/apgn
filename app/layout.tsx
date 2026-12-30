import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const ICON_VERSION = "20261230";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const brand = Manrope({
  subsets: ["latin"],
  display: "swap",
  weight: "700",
  variable: "--font-brand",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "YEIDA Plots and Greater Noida Property Dealer | Anupam Properties",
    template: "%s",
  },
  description:
    "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Established 2005.",
  applicationName: "Anupam Properties",
  authors: [{ name: "Anupam Properties" }],
  creator: "Anupam Properties",
  publisher: "Anupam Properties",
  category: "Real estate",
  formatDetection: {
    telephone: false,
    date: false,
    email: false,
    address: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: `/icon-48.png?v=${ICON_VERSION}`, sizes: "48x48", type: "image/png" },
      { url: `/icon-96.png?v=${ICON_VERSION}`, sizes: "96x96", type: "image/png" },
      { url: `/icon-192.png?v=${ICON_VERSION}`, sizes: "192x192", type: "image/png" },
      { url: `/icon-512.png?v=${ICON_VERSION}`, sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: `/apple-icon.png?v=${ICON_VERSION}`, sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F1E6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${brand.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
