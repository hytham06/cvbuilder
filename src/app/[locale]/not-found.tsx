import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("notFound");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="mt-3 text-lg font-semibold text-slate-800">{t("title")}</p>
      <p className="mt-1 text-sm text-slate-600">{t("description")}</p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#162d4a]"
      >
        {t("backHome")}
      </Link>
    </div>
  );
}
