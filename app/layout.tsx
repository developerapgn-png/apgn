import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${brand.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
