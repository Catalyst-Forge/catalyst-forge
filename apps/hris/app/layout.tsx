import type { Metadata } from "next";
import { DemoLeadBar } from "@repo/ui/demo-lead-bar";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hris.catalystforge.co.id"),
  title: {
    default: "Catalyst HRIS | People Operations Demo",
    template: "%s | Catalyst HRIS",
  },
  description:
    "HRIS demo untuk employee management, attendance, leave, payroll, performance, dan struktur organisasi.",
  keywords: [
    "HRIS Indonesia",
    "employee management",
    "payroll system",
    "attendance system",
    "CatalystForge",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Catalyst HRIS | People Operations Demo",
    description:
      "Demo HRIS profesional untuk employee data, attendance, payroll, dan performance.",
    images: ["https://catalystforge.co.id/opengraph-image"],
    url: "https://hris.catalystforge.co.id",
    siteName: "Catalyst HRIS",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Catalyst HRIS | People Operations Demo",
    description:
      "Employee management, attendance, payroll, dan people analytics.",
    images: ["https://catalystforge.co.id/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        {children}
        <DemoLeadBar appName="Catalyst HRIS" />
      </body>
    </html>
  );
}
