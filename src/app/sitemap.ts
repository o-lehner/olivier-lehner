import type { MetadataRoute } from "next";
import { apps } from "@/lib/apps";

const BASE = "https://www.olivierlehner.xyz";

export default function sitemap(): MetadataRoute.Sitemap {
  const appPages: MetadataRoute.Sitemap = apps.map((app) => ({
    url: `${BASE}/app/${app.slug}`,
    lastModified: new Date(app.updatedAt ?? "2026-09-01"),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: BASE,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...appPages,
  ];
}
