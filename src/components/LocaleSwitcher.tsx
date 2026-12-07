"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

interface LocaleSwitcherProps {
  variant?: "light" | "dark";
}

export function LocaleSwitcher({ variant = "light" }: LocaleSwitcherProps) {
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
      className={
        variant === "dark"
          ? "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm transition hover:border-white/25 hover:bg-white/15 cursor-pointer"
          : "inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-sm font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
      }
      aria-label={t("switchLanguage")}
    >
      <Languages
        className={
          variant === "dark"
            ? "h-3.5 w-3.5 text-emerald-300"
            : "h-4 w-4 text-slate-500"
        }
      />
      <span>{t("switchLanguage")}</span>
    </button>
  );
}
