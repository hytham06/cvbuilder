"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("common");
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale: AppLocale = locale === "ar" ? "en" : "ar";

  function handleSwitch() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
      aria-label={t("switchLanguage")}
    >
      <Languages className="h-4 w-4 text-slate-500" />
      <span>{t("switchLanguage")}</span>
    </button>
  );
}
