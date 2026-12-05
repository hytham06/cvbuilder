import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Lightbulb } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { BlogCtaBanner } from "@/components/blog/BlogCtaBanner";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-posts";
import { getSiteUrl } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    BLOG_POSTS.map((post) => ({ locale, slug: post.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const content = post[safeLocale];
  const baseUrl = getSiteUrl();
  const canonicalUrl =
    safeLocale === "ar"
      ? `${baseUrl}/blog/${post.slug}`
      : `${baseUrl}/en/blog/${post.slug}`;

  return {
    title: content.title,
    description: content.description,
    keywords: content.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${baseUrl}/blog/${post.slug}`,
        en: `${baseUrl}/en/blog/${post.slug}`,
        "x-default": `${baseUrl}/blog/${post.slug}`,
      },
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: content.title,
      description: content.description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      locale: safeLocale === "ar" ? "ar_JO" : "en_US",
      siteName: "CVBuilder",
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(safeLocale);

  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const content = post[safeLocale];
  const t = await getTranslations("blog");
  const tNav = await getTranslations("nav");
  const tBrand = await getTranslations("brand");

  const baseUrl = getSiteUrl();
  const pageUrl =
    safeLocale === "ar"
      ? `${baseUrl}/blog/${post.slug}`
      : `${baseUrl}/en/blog/${post.slug}`;
  const blogIndexUrl =
    safeLocale === "ar" ? `${baseUrl}/blog` : `${baseUrl}/en/blog`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: content.title,
    description: content.description,
    inLanguage: safeLocale,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    author: {
      "@type": "Organization",
      name: "CVBuilder",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "CVBuilder",
      url: baseUrl,
    },
    keywords: content.keywords.join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "CVBuilder",
        item: safeLocale === "ar" ? `${baseUrl}/` : `${baseUrl}/en`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: tNav("guides"),
        item: blogIndexUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: content.title,
        item: pageUrl,
      },
    ],
  };

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(
    0,
    3
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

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
            <Link href="/blog" className="font-bold text-[#1e3a5f] transition">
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
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e3a5f] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{t("backToGuides")}</span>
          </Link>

          <header className="mt-5 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-md bg-[#1e3a5f]/10 px-2.5 py-1 font-bold text-[#1e3a5f]">
                {content.category}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                {new Intl.DateTimeFormat(
                  safeLocale === "ar" ? "ar-JO" : "en-US",
                  { dateStyle: "long" }
                ).format(new Date(post.publishedAt))}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {t("minRead", { minutes: post.readingTimeMinutes })}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              {content.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {content.description}
            </p>
          </header>

          {/* Article Sections + Mid-Article CTA */}
          <div className="mt-8 space-y-8">
            {content.sections.map((section, idx) => (
              <div key={section.heading}>
                <section className="space-y-3.5">
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-sm leading-8 text-slate-700 sm:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc space-y-2 ps-5 text-sm leading-7 text-slate-700 sm:text-base">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}

                  {section.tip && (
                    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-950">
                      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div className="text-xs leading-relaxed sm:text-sm">
                        <strong className="block font-bold text-emerald-900">
                          {t("proTip")}
                        </strong>
                        <p className="mt-1">{section.tip}</p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Mid-article CTA after first section */}
                {idx === 0 && <BlogCtaBanner compact />}
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <BlogCtaBanner />

          {/* Related Guides */}
          <section className="mt-12 border-t border-slate-200 pt-8">
            <h2 className="text-lg font-bold text-slate-900">
              {t("relatedGuides")}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {relatedPosts.map((rel) => {
                const relContent = rel[safeLocale];
                return (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-[#1e3a5f]/40 hover:shadow-sm"
                  >
                    <span className="text-[11px] font-bold text-[#1e3a5f]">
                      {relContent.category}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900 line-clamp-3">
                      {relContent.title}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </section>
        </article>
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
