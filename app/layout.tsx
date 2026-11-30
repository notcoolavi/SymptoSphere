import type { Metadata, Viewport } from "next";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/instrument-serif";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "SymptoSphere",
  openGraph: { type: "website", siteName: "SymptoSphere", title: "SymptoSphere | Symptom checker with photo scan", description: "Describe your symptoms or scan a photo. For education only, not medical advice." },
  twitter: { card: "summary_large_image" },
  title: {
    default: "SymptoSphere | Symptom checker with photo scan",
    template: "%s | SymptoSphere",
  },
  description:
    "A student project: describe your symptoms or scan a photo, see possible conditions and simple home care tips. For education only, not medical advice.",
};

export const viewport: Viewport = {
  themeColor: "#060A12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="backdrop" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
