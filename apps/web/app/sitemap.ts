import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE_URL = "https://daftar1.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/guides/`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/guides/cake-cost-calculator/`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy/`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
