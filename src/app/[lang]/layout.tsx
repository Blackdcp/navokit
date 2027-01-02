import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import "../globals.css";
import { getDictionary } from "../../lib/dictionaries";
import { Analytics } from '@vercel/analytics/react';
import GoogleAnalytics from "../../components/GoogleAnalytics";
import MicrosoftClarity from "../../components/MicrosoftClarity";
import { BRAND_ICONS, isSupportedLanguage, localizedCanonical, SITE_URL, SUPPORTED_LANGUAGES } from "../../lib/site";
import { safeJsonLd, siteEntities } from "../../lib/schema";

export const dynamicParams = false;

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-loaded",
});

export function generateStaticParams() {
  return SUPPORTED_LANGUAGES.map(lang => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  if (!isSupportedLanguage(resolvedParams.lang)) {
    notFound();
  }

  const dict = await getDictionary(resolvedParams.lang);
  
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    keywords: dict.meta.keywords,
    alternates: localizedCanonical(resolvedParams.lang),
    icons: BRAND_ICONS,
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      url: `${SITE_URL}/${resolvedParams.lang}`,
      type: "website",
      images: [
        {
          url: "/opengraph-image.png",
          width: 1024,
          height: 1024,
          alt: dict.meta.title,
        }
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: ["/twitter-image.png"],
    }
  };
}

export default async function RootLayout({ 
  children,
  params,
}: { 
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params;
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
  const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "zsayyr320s";

  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  return (
    <html lang={lang} data-scroll-behavior="smooth" className={inter.variable}>
      <body className={lang === 'en' ? 'font-en tracking-tight' : 'font-zh'}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(siteEntities()) }} />
        {children}
        <Analytics />
        <GoogleAnalytics measurementId={gaMeasurementId} />
        <MicrosoftClarity projectId={clarityProjectId} />
      </body>
    </html>
  );
}
