import type { Metadata } from "next";
import { apps, getAppBySlug } from "@/lib/apps";
import AppDetailClient from "./AppDetailClient";

const BASE = "https://www.olivierlehner.xyz";

export function generateStaticParams() {
  return apps.map((app) => ({ slug: app.slug }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) return { title: "Nie znaleziono — Olivier Lehner" };

  const title = `${app.name} — Olivier Lehner`;
  const description = `${app.name}: ${app.description.pl} (${app.os}, ${app.size})`;
  const url = `${BASE}/app/${app.slug}`;
  const ogImage = app.screenshots.find((s) => !s.endsWith(".mp4")) ?? app.icon;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: app.description.pl,
      url,
      siteName: "Olivier Lehner — Apps",
      locale: "pl_PL",
      type: "article",
      images: [{ url: ogImage, alt: `${app.name} — Olivier Lehner` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: app.description.pl,
      images: [ogImage],
    },
  };
}

export default async function AppDetailPage({ params }: Props) {
  const { slug } = await params;
  const app = getAppBySlug(slug);

  const images = app
    ? [app.icon, ...app.screenshots.filter((s) => !/\.(mp4|mov|webm)$/i.test(s))].map(
        (s) => `${BASE}${s.startsWith("/") ? s : `/${s}`}`
      )
    : [];

  const jsonLd = app
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: app.name,
        url: `${BASE}/app/${app.slug}`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: app.os,
        softwareVersion: app.version,
        description: app.description.en,
        image: images,
        screenshot: images.filter((u) => !u.endsWith(app.icon)),
        author: {
          "@type": "Person",
          "@id": `${BASE}/#person`,
          name: "Olivier Lehner",
          url: BASE,
          image: {
            "@type": "ImageObject",
            url: `${BASE}/olivier-lehner.jpg`,
            width: 720,
            height: 720,
            caption: "Olivier Lehner — zdjęcie profilowe",
          },
        },
        offers: { "@type": "Offer", price: "0", priceCurrency: "PLN" },
      }
    : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <AppDetailClient slug={slug} />
    </>
  );
}
