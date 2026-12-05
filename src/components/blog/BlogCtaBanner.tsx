import { ArrowRight, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

interface BlogCtaBannerProps {
  compact?: boolean;
}

export async function BlogCtaBanner({ compact = false }: BlogCtaBannerProps) {
  const t = await getTranslations("blog");

  return (
    <aside
      className={
        compact
          ? "my-8 rounded-2xl border border-[#1e3a5f]/20 bg-gradient-to-br from-[#1e3a5f] to-[#162d4a] p-5 text-white shadow-sm sm:p-6"
          : "mt-10 rounded-2xl border border-[#1e3a5f]/20 bg-gradient-to-br from-[#1e3a5f] to-[#162d4a] p-6 text-white shadow-md sm:p-8"
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" />
            CVBuilder ATS
          </span>
          <h3 className="mt-3 text-lg font-bold leading-snug sm:text-xl">
            {t("ctaTitle")}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {t("ctaDescription")}
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#1e3a5f] shadow-xs transition hover:bg-slate-100"
        >
          <span>{t("ctaButton")}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </aside>
  );
}
