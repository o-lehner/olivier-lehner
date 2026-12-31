import type { MetadataRoute } from "next";

const BASE = "https://www.olivierlehner.xyz";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: "Googlebot-Image", allow: "/" },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
