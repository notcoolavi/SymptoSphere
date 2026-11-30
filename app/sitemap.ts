import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return ["", "/start", "/model", "/terms", "/disclaimer"].map((p) => ({ url: base + p, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.6 }));
}
