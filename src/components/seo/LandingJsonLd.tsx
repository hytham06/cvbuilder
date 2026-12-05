import type { AppLocale } from "@/i18n/routing";
import { getSiteUrl, LANDING_FAQS } from "@/lib/seo";

interface LandingJsonLdProps {
  locale: AppLocale;
}

export function LandingJsonLd({ locale }: LandingJsonLdProps) {
  const baseUrl = getSiteUrl();
  const pageUrl = locale === "ar" ? `${baseUrl}/` : `${baseUrl}/en`;
  const faqs = LANDING_FAQS[locale];

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "CVBuilder",
    url: pageUrl,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: ["ar", "en"],
    availableLanguage: ["Arabic", "English"],
    description:
      locale === "ar"
        ? "منشئ سيرة ذاتية احترافي متوافق مع أنظمة ATS باللغة العربية والإنجليزية وثنائية اللغة للأردن والخليج مع تحسين ذكي عبر Google Gemini."
        : "Arabic-first, ATS-friendly resume builder tailored for Jordan and the Gulf with Arabic RTL, English LTR, and Bilingual templates plus Google Gemini AI enhancement.",
    offers: [
      {
        "@type": "Offer",
        name: locale === "ar" ? "الباقة المجانية" : "Free Tier",
        price: "0",
        priceCurrency: "JOD",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: locale === "ar" ? "تحميل سيرة واحدة" : "Single CV Download",
        price: "2",
        priceCurrency: "JOD",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: locale === "ar" ? "اشتراك شهري غير محدود" : "Monthly Unlimited Pro",
        price: "5",
        priceCurrency: "JOD",
        availability: "https://schema.org/InStock",
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
