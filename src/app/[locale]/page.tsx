import {
  CheckCircle2,
  FileText,
  Globe,
  Languages,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { LandingJsonLd } from "@/components/seo/LandingJsonLd";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { LANDING_FAQS } from "@/lib/seo";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const faqs = LANDING_FAQS[safeLocale];

  const t = await getTranslations("landing");
  const tNav = await getTranslations("nav");
  const tCommon = await getTranslations("common");
  const tBrand = await getTranslations("brand");

  const featureItems = [
    {
      icon: Languages,
      title: t("features.rtl.title"),
      description: t("features.rtl.description"),
    },
    {
      icon: FileText,
      title: t("features.ats.title"),
      description: t("features.ats.description"),
    },
    {
      icon: Sparkles,
      title: t("features.ai.title"),
      description: t("features.ai.description"),
    },
    {
      icon: SlidersHorizontal,
      title: t("features.regional.title"),
      description: t("features.regional.description"),
    },
  ];

  const templates = [
    {
      id: "arabic-rtl",
      badge: "RTL",
      title: t("templates.arabicRtl.title"),
      description: t("templates.arabicRtl.description"),
    },
    {
      id: "english-ltr",
      badge: "LTR",
      title: t("templates.englishLtr.title"),
      description: t("templates.englishLtr.description"),
    },
    {
      id: "bilingual",
      badge: "AR + EN",
      title: t("templates.bilingual.title"),
      description: t("templates.bilingual.description"),
    },
  ];

  const pricingPlans = [
    {
      key: "free",
      highlighted: false,
      name: t("pricing.free.name"),
      price: t("pricing.free.price"),
      period: t("pricing.free.period"),
      description: t("pricing.free.description"),
      features: t.raw("pricing.free.features") as string[],
    },
    {
      key: "single",
      highlighted: false,
      name: t("pricing.single.name"),
      price: t("pricing.single.price"),
      period: t("pricing.single.period"),
      description: t("pricing.single.description"),
      features: t.raw("pricing.single.features") as string[],
    },
    {
      key: "pro",
      highlighted: true,
      name: t("pricing.pro.name"),
      price: t("pricing.pro.price"),
      period: t("pricing.pro.period"),
      description: t("pricing.pro.description"),
      features: t.raw("pricing.pro.features") as string[],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <LandingJsonLd locale={safeLocale} />
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e3a5f] text-white font-bold">
              CV
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {tBrand("name")}
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900 transition">
              {tNav("features")}
            </a>
            <a href="#templates" className="hover:text-slate-900 transition">
              {tNav("templates")}
            </a>
            <a href="#pricing" className="hover:text-slate-900 transition">
              {tNav("pricing")}
            </a>
            <Link href="/blog" className="hover:text-slate-900 transition">
              {tNav("guides")}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <LocaleSwitcher />
            <Link
              href="/login"
              className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex"
            >
              {tNav("login")}
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#162d4a]"
            >
              {tNav("signup")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
                <Globe className="h-3.5 w-3.5" />
                {t("badge")}
              </span>

              <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                {t("title")}
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                {t("subtitle")}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-xl bg-[#1e3a5f] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#162d4a]"
                >
                  {t("ctaPrimary")}
                </Link>
                <a
                  href="#templates"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {t("ctaSecondary")}
                </a>
              </div>

              <p className="mt-4 text-xs text-slate-500">{t("freeNote")}</p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("featuresTitle")}
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {featureItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#1e3a5f]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Templates */}
        <section
          id="templates"
          className="border-y border-slate-200/80 bg-white py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
              {t("templatesTitle")}
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <span className="inline-block rounded-md bg-[#1e3a5f]/10 px-2.5 py-1 text-xs font-bold text-[#1e3a5f]">
                    {tpl.badge}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {tpl.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {tpl.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("pricingTitle")}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pricingPlans.map((plan) => (
              <div
                key={plan.key}
                className={
                  plan.highlighted
                    ? "flex flex-col rounded-2xl border-2 border-[#1e3a5f] bg-white p-6 shadow-md"
                    : "flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                }
              >
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {plan.description}
                </p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-sm font-medium text-slate-600">
                    {tCommon("jod")} / {plan.period}
                  </span>
                </div>

                <ul className="mt-6 space-y-2.5 text-sm text-slate-700 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section (matches FAQPage JSON-LD) */}
        <section
          id="faq"
          className="border-t border-slate-200/80 bg-white py-16"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
              {t("faqTitle")}
            </h2>

            <div className="mt-8 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900 sm:text-base">
                    <span>{faq.question}</span>
                    <span className="text-slate-400 transition group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4 px-4">
          <span>
            {tBrand("name")} — {tBrand("tagline")}
          </span>
          <Link
            href="/blog"
            className="font-semibold text-[#1e3a5f] hover:underline"
          >
            {tNav("guides")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
