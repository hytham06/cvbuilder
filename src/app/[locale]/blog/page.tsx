import type { Metadata } from "next";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { BlogCtaBanner } from "@/components/blog/BlogCtaBanner";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { getSiteUrl } from "@/lib/seo";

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
  const canonicalUrl =
    safeLocale === "ar" ? `${baseUrl}/blog` : `${baseUrl}/en/blog`;

  const title =
    safeLocale === "ar"
      ? "أدلة التوظيف وكتابة السيرة الذاتية ATS للأردن والخليج"
      : "ATS Resume & Career Guides for Jordan & the Gulf";
  const description =
    safeLocale === "ar"
      ? "أدلة عملية لتجاوز أنظمة ATS، وتنسيق السيرة الذاتية العربية والإنجليزية، والكلمات المفتاحية المطلوبة في سوق العمل الأردني والخليجي."
      : "Practical guides on passing ATS scanners, bilingual Arabic-English CV formatting, high-impact keywords, and AI resume writing for Jordan and the Gulf.";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${baseUrl}/blog`,
        en: `${baseUrl}/en/blog`,
        "x-default": `${baseUrl}/blog`,
      },
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title,
      description,
      locale: safeLocale === "ar" ? "ar_JO" : "en_US",
      siteName: "CVBuilder",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const t = await getTranslations("blog");
  const tNav = await getTranslations("nav");
  const tBrand = await getTranslations("brand");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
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
            <Link href="/" className="hover:text-slate-900 transition">
              {tNav("features")}
            </Link>
            <Link
              href="/blog"
              className="font-bold text-[#1e3a5f] transition"
            >
              {tNav("guides")}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <LocaleSwitcher />
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#162d4a]"
            >
              {tNav("dashboard")}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="border-b border-slate-200/80 bg-white py-14 sm:py-18">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              <BookOpen className="h-3.5 w-3.5" />
              {t("badge")}
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {t("subtitle")}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {BLOG_POSTS.map((post) => {
              const content = post[safeLocale];
              return (
                <article
                  key={post.slug}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-[#1e3a5f]/10 px-2.5 py-1 font-bold text-[#1e3a5f]">
                        {content.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {t("minRead", { minutes: post.readingTimeMinutes })}
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold leading-snug text-slate-900">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-[#1e3a5f] transition"
                      >
                        {content.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {content.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Intl.DateTimeFormat(
                        safeLocale === "ar" ? "ar-JO" : "en-US",
                        { dateStyle: "medium" }
                      ).format(new Date(post.publishedAt))}
                    </span>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-[#1e3a5f] hover:underline"
                    >
                      <span>{t("readMore")}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <BlogCtaBanner />
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4 px-4">
          <span>
            {tBrand("name")} — {tBrand("tagline")}
          </span>
          <Link href="/blog" className="font-semibold text-[#1e3a5f] hover:underline">
            {tNav("guides")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
