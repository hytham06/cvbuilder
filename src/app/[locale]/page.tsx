import {
  ArrowRight,
  CheckCircle2,
  Crown,
  FileText,
  Globe,
  Languages,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { HeroDemoShowcase } from "@/components/landing/HeroDemoShowcase";
import { ProductTourTabs } from "@/components/landing/ProductTourTabs";
import { TiltBentoCard } from "@/components/landing/TiltBentoCard";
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
  const isAr = safeLocale === "ar";

  const featureItems = [
    {
      icon: Languages,
      span: "lg:col-span-7",
      tag: "RTL + LTR + Bilingual",
      title: t("features.rtl.title"),
      description: t("features.rtl.description"),
      accent: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    },
    {
      icon: FileText,
      span: "lg:col-span-5",
      tag: "98% ATS Pass",
      title: t("features.ats.title"),
      description: t("features.ats.description"),
      accent: "bg-sky-500/10 text-sky-700 border-sky-500/20",
    },
    {
      icon: Sparkles,
      span: "lg:col-span-5",
      tag: "Google Gemini AI",
      title: t("features.ai.title"),
      description: t("features.ai.description"),
      accent: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
    },
    {
      icon: SlidersHorizontal,
      span: "lg:col-span-7",
      tag: isAr ? "الأردن والخليج" : "Jordan & Gulf",
      title: t("features.regional.title"),
      description: t("features.regional.description"),
      accent: "bg-amber-500/10 text-amber-800 border-amber-500/20",
    },
  ];

  const templates = [
    {
      id: "arabic-rtl",
      badge: "RTL",
      dir: "rtl" as const,
      title: t("templates.arabicRtl.title"),
      description: t("templates.arabicRtl.description"),
    },
    {
      id: "english-ltr",
      badge: "LTR",
      dir: "ltr" as const,
      title: t("templates.englishLtr.title"),
      description: t("templates.englishLtr.description"),
    },
    {
      id: "bilingual",
      badge: "AR + EN",
      dir: "rtl" as const,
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#090D16]">
      <LandingJsonLd locale={safeLocale} />

      {/* Obsidian Mesh Hero + Floating Glassmorphic Pill Navbar */}
      <div className="relative overflow-hidden bg-obsidian-mesh text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-dark opacity-70"
        />

        {/* Floating Glassmorphic Pill Navbar */}
        <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-white/12 bg-[#0B1120]/95 px-4 py-2.5 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.6)] sm:px-5">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-xs font-extrabold text-[#090D16] shadow-inner">
                CV
              </div>
              <span className="text-base font-extrabold tracking-tight text-white">
                {tBrand("name")}
              </span>
            </Link>

            <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 text-xs font-medium text-slate-300 md:flex">
              <a
                href="#features"
                className="rounded-full px-3.5 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                {tNav("features")}
              </a>
              <a
                href="#templates"
                className="rounded-full px-3.5 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                {tNav("templates")}
              </a>
              <a
                href="#pricing"
                className="rounded-full px-3.5 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                {tNav("pricing")}
              </a>
              <Link
                href="/blog"
                prefetch={true}
                className="rounded-full px-3.5 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                {tNav("guides")}
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <LocaleSwitcher variant="dark" />
              <Link
                href="/login"
                prefetch={true}
                className="hidden rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white sm:inline-flex"
              >
                {tNav("login")}
              </Link>
              <Link
                href="/signup"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#090D16] shadow-sm transition hover:bg-emerald-300 active:scale-[0.98]"
              >
                <span>{tNav("signup")}</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Split Hero with Interactive 3D Resume Showcase */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pb-28 sm:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <div className="lg:col-span-6 text-center lg:text-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
                <Globe className="h-3.5 w-3.5" />
                {t("badge")}
              </span>

              <h1 className="mt-6 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl">
                {t("title")}
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
                {t("subtitle")}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#090D16] shadow-[0_12px_32px_-8px_rgba(255,255,255,0.45)] transition hover:bg-emerald-300 active:scale-[0.98]"
                >
                  <span>{t("ctaPrimary")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </Link>
                <a
                  href="#templates"
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/30 hover:bg-white/10"
                >
                  {t("ctaSecondary")}
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400 lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  {t("freeNote")}
                </span>
                <span>•</span>
                <span>Cairo · Tajawal · Noto Sans Arabic</span>
              </div>
            </div>

            {/* Animated 60fps Product-Demo Showcase */}
            <div className="lg:col-span-6">
              <HeroDemoShowcase locale={safeLocale} />
            </div>
          </div>
        </section>
      </div>

      <main className="flex-1 bg-porcelain-mesh">
        {/* Interactive Product Tour Tabs */}
        <ProductTourTabs locale={safeLocale} />

        {/* Features Bento Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl">
              {t("featuresTitle")}
            </h2>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            {featureItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className={item.span}>
                  <TiltBentoCard>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#090D16] text-white shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold ${item.accent}`}
                      >
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#090D16] sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </TiltBentoCard>
                </div>
              );
            })}
          </div>
        </section>

        {/* ATS Templates Showcase */}
        <section
          id="templates"
          className="border-y border-slate-900/[0.06] bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl">
                {t("templatesTitle")}
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {templates.map((tpl) => (
                <TiltBentoCard key={tpl.id} className="bg-[#F8FAFC]">
                  {/* Crisp A4 Mini Wireframe */}
                  <div
                    dir={tpl.dir}
                    className="mb-5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                      <div className="space-y-1.5">
                        <div className="h-2.5 w-24 rounded-full bg-[#090D16]" />
                        <div className="h-1.5 w-16 rounded-full bg-emerald-600/70" />
                      </div>
                      <span className="rounded-md bg-[#090D16] px-2 py-0.5 text-[10px] font-bold text-white">
                        {tpl.badge}
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-slate-200" />
                      <div className="h-1.5 w-5/6 rounded-full bg-slate-200" />
                      <div className="pt-1 flex gap-1.5">
                        <div className="h-3 w-10 rounded bg-slate-100" />
                        <div className="h-3 w-12 rounded bg-slate-100" />
                        <div className="h-3 w-9 rounded bg-slate-100" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg font-extrabold tracking-tight text-[#090D16]">
                    {tpl.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {tpl.description}
                  </p>
                </TiltBentoCard>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Bento Section */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-4xl">
              {t("pricingTitle")}
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {pricingPlans.map((plan) => (
              <TiltBentoCard
                key={plan.key}
                variant={plan.highlighted ? "obsidian" : "light"}
                className={
                  plan.highlighted ? "ring-2 ring-emerald-400/50" : undefined
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`text-lg font-extrabold tracking-tight ${
                      plan.highlighted ? "text-white" : "text-[#090D16]"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  {plan.highlighted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-400/30">
                      <Crown className="h-3 w-3" />
                      Pro
                    </span>
                  )}
                </div>

                <p
                  className={`mt-1.5 text-sm ${
                    plan.highlighted ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.description}
                </p>

                <div className="mt-6 flex items-baseline gap-2">
                  <span
                    className={`text-4xl font-extrabold tracking-tight ${
                      plan.highlighted ? "text-white" : "text-[#090D16]"
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      plan.highlighted ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {tCommon("jod")} / {plan.period}
                  </span>
                </div>

                <ul
                  className={`mt-6 space-y-3 text-sm flex-1 ${
                    plan.highlighted ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.highlighted
                            ? "text-emerald-400"
                            : "text-emerald-600"
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`mt-7 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${
                    plan.highlighted
                      ? "bg-white text-[#090D16] hover:bg-emerald-300"
                      : "bg-[#090D16] text-white hover:bg-slate-800"
                  }`}
                >
                  {t("ctaPrimary")}
                </Link>
              </TiltBentoCard>
            ))}
          </div>
        </section>

        {/* FAQ Section (matches FAQPage JSON-LD) */}
        <section
          id="faq"
          className="border-t border-slate-900/[0.06] bg-white py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#090D16] sm:text-3xl">
              {t("faqTitle")}
            </h2>

            <div className="mt-10 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-slate-900/[0.08] bg-[#F8FAFC] p-5 transition hover:border-slate-900/15"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#090D16] sm:text-base">
                    <span>{faq.question}</span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 border border-slate-200 transition group-open:rotate-180">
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

      <footer className="border-t border-white/10 bg-[#090D16] py-8 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-[10px] font-extrabold text-[#090D16]">
              CV
            </div>
            <span className="font-bold text-white">{tBrand("name")}</span>
            <span>— {tBrand("tagline")}</span>
          </div>
          <Link
            href="/blog"
            className="font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            {tNav("guides")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
