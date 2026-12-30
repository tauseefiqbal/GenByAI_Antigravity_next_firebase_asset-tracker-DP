import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "AssetPulse — Enterprise Asset Tracker & Analytics",
    template: "%s | AssetPulse",
  },
  description:
    "Full-stack enterprise asset management platform built with Next.js and Firebase featuring real-time inventory tracking, depreciation curves, interactive dashboards, and maintenance scheduling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-indigo-500/20 selection:text-indigo-700 dark:selection:text-indigo-300">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
