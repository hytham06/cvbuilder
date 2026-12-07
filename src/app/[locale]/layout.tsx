import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/seo";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const SEO_COPY: Record<
  AppLocale,
  {
    title: string;
    titleTemplate: string;
    description: string;
    keywords: string[];
    ogLocale: string;
    ogAlternateLocale: string;
  }
> = {
  ar: {
    title: "CVBuilder — إنشاء سيرة ذاتية ATS احترافية عربي وإنجليزي للأردن والخليج",
    titleTemplate: "%s | CVBuilder",
    description:
      "أنشئ سيرة ذاتية احترافية متوافقة مع أنظمة الفرز الآلي ATS باللغة العربية (RTL) أو الإنجليزية أو ثنائية اللغة، مع معاينة فورية بمقاس A4 وتحسين ذكي عبر Google Gemini وتحميل PDF فوري.",
    keywords: [
      "إنشاء سيرة ذاتية ATS",
      "سيرة ذاتية عربي إنجليزي",
      "صانع السيرة الذاتية",
      "سيرة ذاتية احترافية PDF",
      "سيرة ذاتية الأردن والخليج",
      "قوالب سيرة ذاتية ATS",
      "CVBuilder",
      "ATS resume builder Jordan",
      "Arabic RTL CV builder",
    ],
    ogLocale: "ar_JO",
    ogAlternateLocale: "en_US",
  },
  en: {
    title: "CVBuilder — Arabic & English ATS Resume Builder for Jordan & the Gulf",
    titleTemplate: "%s | CVBuilder",
    description:
      "Build an ATS-friendly resume in Arabic RTL, English LTR, or Bilingual format with real-time A4 preview, Google Gemini AI bullet enhancement, and clean selectable-text PDF export.",
    keywords: [
      "ATS resume builder Jordan",
      "Arabic RTL resume builder",
      "bilingual CV maker Gulf",
      "ATS-friendly CV builder",
      "English Arabic resume template",
      "AI resume bullet enhancer",
      "CVBuilder",
      "إنشاء سيرة ذاتية ATS",
    ],
    ogLocale: "en_US",
    ogAlternateLocale: "ar_JO",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;

  const baseUrl = getSiteUrl();
  const seo = SEO_COPY[safeLocale];
  const canonicalPath = safeLocale === "ar" ? "/" : "/en";
  const canonicalUrl = `${baseUrl}${canonicalPath === "/" ? "/" : canonicalPath}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: seo.title,
      template: seo.titleTemplate,
    },
    description: seo.description,
    keywords: seo.keywords,
    applicationName: "CVBuilder",
    authors: [{ name: "CVBuilder" }],
    creator: "CVBuilder",
    publisher: "CVBuilder",
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${baseUrl}/`,
        en: `${baseUrl}/en`,
        "x-default": `${baseUrl}/`,
      },
    },
    openGraph: {
      type: "website",
      siteName: "CVBuilder",
      url: canonicalUrl,
      title: seo.title,
      description: seo.description,
      locale: seo.ogLocale,
      alternateLocale: [seo.ogAlternateLocale],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
    },
    verification: {
      google: "xO1NBJKGZBOoYWBO-rH3WQo0jO5BJOuODSHo687qTvU",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-[#090D16] antialiased selection:bg-emerald-200/70 selection:text-[#090D16]">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
