import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/lib/i18n";
import { Analytics } from "@vercel/analytics/next";
import SiteEffects from "@/components/SiteEffects";
import ScrollRuler from "@/components/ScrollRuler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.olivierlehner.xyz"),
  title: {
    default: "Olivier Lehner — Apps",
    template: "%s — Olivier Lehner",
  },
  description: "Olivier Lehner — aplikacje na macOS i web które oszczędzają czas. Remo (sticky notes), Memo (mapy myśli), Always On The Top (pin okien). Surowe, szybkie, bez subskrypcji.",
  keywords: ["Olivier Lehner", "Remo", "Memo", "Always On The Top", "aplikacje macOS", "sticky notes mac", "mapy myśli mac", "mind map macOS", "pin window on top macOS"],
  authors: [{ name: "Olivier Lehner", url: "https://www.olivierlehner.xyz" }],
  creator: "Olivier Lehner",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Olivier Lehner — Apps",
    description: "Aplikacje na macOS i web które oszczędzają czas. Remo, Always On The Top.",
    url: "https://www.olivierlehner.xyz",
    siteName: "Olivier Lehner — Apps",
    locale: "pl_PL",
    type: "website",
    images: [
      {
        url: "/logo-pixel.png",
        width: 1200,
        height: 630,
        alt: "Olivier Lehner — Apps",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Olivier Lehner — Apps",
    description: "Aplikacje na macOS i web które oszczędzają czas.",
    images: ["/logo-pixel.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Olivier Lehner — Apps",
        url: "https://www.olivierlehner.xyz",
        inLanguage: ["pl", "en"],
      },
      {
        "@type": "Person",
        name: "Olivier Lehner",
        url: "https://olivierlehner.xyz",
        sameAs: "https://www.linkedin.com/in/olivier-lehner/",
        jobTitle: "Menedżer ds. treści",
      },
    ],
  };
  return (
    <html lang="pl" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#050507] text-[#fafafa]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <LanguageProvider>
          {/* opencode-like centered column with side borders */}
          <div className="mx-auto w-full max-w-[1080px] min-h-screen flex flex-col bg-[#09090b] border-x border-[#1f1f23] shadow-[0_0_0_1px_rgba(0,0,0,1)] overflow-x-clip">
            <Header />
            <div className="flex-1 flex flex-col pb-[60px] sm:pb-0">{children}</div>
            <Footer />
            <div className="hidden sm:block border-t border-[#27272a] mt-0">
              <div className="mx-auto max-w-[1080px] px-4 sm:px-6 py-6 text-[11px] font-mono tracking-wide text-zinc-500">© 2026 <a href="https://www.linkedin.com/in/olivier-lehner/" target="_blank" rel="noopener noreferrer">OLIVIER LEHNER</a></div>
            </div>
          </div>
          {/* site-wide behaviour: Lenis-like smooth wheel + reveal-on-scroll + right-edge ruler scrollbar */}
          <SiteEffects />
          <ScrollRuler />
          {/* Vercel Web Analytics — page views / visitors in the Vercel dashboard (free on Hobby) */}
          <Analytics />
          <noscript>
            <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important;animation:none!important}`}</style>
          </noscript>
        </LanguageProvider>
      </body>
    </html>
  );
}
