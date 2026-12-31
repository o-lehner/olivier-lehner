import type { MetadataRoute } from "next";
import { apps, type AppEntry } from "@/lib/apps";

const BASE = "https://www.olivierlehner.xyz";
const abs = (p: string) => `${BASE}${p.startsWith("/") ? p : `/${p}`}`;
const appImages = (app: AppEntry) =>
  [app.icon, ...app.screenshots.filter((s) => !/\.(mp4|mov|webm)$/i.test(s))].map(abs);

export default function sitemap(): MetadataRoute.Sitemap {
  const appPages: MetadataRoute.Sitemap = apps.map((app) => ({
    url: `${BASE}/app/${app.slug}`,
    lastModified: new Date(app.updatedAt ?? "2026-09-01"),
    changeFrequency: "weekly",
    priority: 0.8,
    images: appImages(app),
  }));

  return [
    {
      url: BASE,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
      images: [`${BASE}/olivier-lehner.jpg`, `${BASE}/og.jpg`],
    },
    ...appPages,
  ];
}
