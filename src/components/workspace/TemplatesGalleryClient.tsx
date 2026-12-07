"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import type { ResumeRow } from "@/types/database";
import type { ResumeTemplateId } from "@/types/resume";

type FilterType = "all" | ResumeTemplateId;

interface TemplateItem {
  id: ResumeTemplateId;
  badge: string;
  dir: "rtl" | "ltr";
  titleKey: "arabicRtl" | "englishLtr" | "bilingual";
  sampleName: string;
  sampleRole: string;
  sampleLocation: string;
  sampleSkills: string[];
}

export function TemplatesGalleryClient() {
  const t = useTranslations("workspace.templates");
  const tLanding = useTranslations("landing.templates");
  const tDash = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const [filter, setFilter] = useState<FilterType>("all");
  const [previewItem, setPreviewItem] = useState<TemplateItem | null>(null);
  const [creatingId, setCreatingId] = useState<ResumeTemplateId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items: TemplateItem[] = [
    {
      id: "arabic-rtl",
      badge: "Arabic RTL",
      dir: "rtl",
      titleKey: "arabicRtl",
      sampleName: "أحمد عبد الله الخطيب",
      sampleRole: "مهندس برمجيات أول — عمّان، الأردن",
      sampleLocation: "عمّان · ahmad@example.com · +962 79 000 0000",
      sampleSkills: ["Next.js", "TypeScript", "SQL", "إدارة المشاريع", "AWS"],
    },
    {
      id: "english-ltr",
      badge: "English LTR",
      dir: "ltr",
      titleKey: "englishLtr",
      sampleName: "Lina Al-Khaled",
      sampleRole: "Senior Product Accountant — Amman / Riyadh",
      sampleLocation: "Amman, Jordan · lina@example.com · +962 79 000 0000",
      sampleSkills: ["IFRS", "SAP ERP", "Financial Modeling", "Excel", "Audit"],
    },
    {
      id: "bilingual",
      badge: "AR + EN",
      dir: "rtl",
      titleKey: "bilingual",
      sampleName: "طارق الحسن | Tariq Al-Hassan",
      sampleRole: "مدير تطوير الأعمال | Business Development Manager",
      sampleLocation: "Amman · Dubai · tariq@example.com",
      sampleSkills: ["B2B Sales", "CRM", "التخطيط الاستراتيجي", "KPI Analytics"],
    },
  ];

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.id === filter);

  async function handleUseTemplate(templateId: ResumeTemplateId) {
    setError(null);
    setCreatingId(templateId);
    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tDash("defaultResumeTitle"),
          template: templateId,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        resume?: ResumeRow;
        error?: string;
      };

      if (!res.ok || !payload.resume) {
        setError(payload.error ?? tCommon("errorGeneric"));
        setCreatingId(null);
        return;
      }

      router.push(`/editor/${payload.resume.id}`);
    } catch {
      setError(tCommon("errorGeneric"));
      setCreatingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            {t("subtitle")}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xs">
          {(
            [
              { id: "all", label: t("filterAll") },
              { id: "arabic-rtl", label: t("filterRtl") },
              { id: "english-ltr", label: t("filterLtr") },
              { id: "bilingual", label: t("filterBilingual") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-[#0B1120] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0B1120]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Templates Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((tpl) => {
          const isCreating = creatingId === tpl.id;
          return (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0B1120] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {tpl.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    {t("atsVerified")}
                  </span>
                </div>

                {/* A4 Wireframe Card */}
                <div
                  dir={tpl.dir}
                  className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F4F6FA] p-3.5"
                >
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2.5">
                    <div className="border-b-2 border-[#0B1120] pb-2">
                      <p className="text-xs font-extrabold text-[#0B1120]">
                        {tpl.sampleName}
                      </p>
                      <p className="text-[10px] font-semibold text-blue-600">
                        {tpl.sampleRole}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-slate-200" />
                      <div className="h-1.5 w-11/12 rounded bg-slate-200" />
                      <div className="h-1.5 w-4/5 rounded bg-slate-200" />
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {tpl.sampleSkills.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-slate-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <h2 className="mt-4 text-base font-extrabold text-[#0B1120]">
                  {tLanding(`${tpl.titleKey}.title`)}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {tLanding(`${tpl.titleKey}.description`)}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setPreviewItem(tpl)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t("preview")}</span>
                </button>
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => handleUseTemplate(tpl.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1120] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {isCreating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>{isCreating ? t("creating") : t("useTemplate")}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full-Screen Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/70 backdrop-blur-md p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="w-full max-w-2xl rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {t("previewModalTitle")}
                </p>
                <h3 className="text-lg font-extrabold text-[#0B1120]">
                  {tLanding(`${previewItem.titleKey}.title`)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-xl border border-[#E2E8F0] p-2 text-slate-500 hover:bg-slate-50 hover:text-[#0B1120] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              dir={previewItem.dir}
              className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F4F6FA] p-6"
            >
              <div className="mx-auto max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-7 shadow-sm space-y-5">
                <div className="border-b-2 border-[#0B1120] pb-3">
                  <p className="text-lg font-extrabold text-[#0B1120]">
                    {previewItem.sampleName}
                  </p>
                  <p className="text-xs font-bold text-blue-600">
                    {previewItem.sampleRole}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {previewItem.sampleLocation}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B1120]">
                    {previewItem.dir === "rtl"
                      ? "الملخص المهني"
                      : "Professional Summary"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {previewItem.dir === "rtl"
                      ? "خبرة تتجاوز 6 سنوات في قيادة المشاريع التقنية والمالية في الأردن والخليج، مع سجل حافل في رفع كفاءة الأداء وتطبيق أفضل الممارسات العالمية."
                      : "6+ years of experience driving enterprise software and financial operations across Jordan and the Gulf with measurable efficiency gains."}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B1120]">
                    {previewItem.dir === "rtl" ? "المهارات الأساسية" : "Core Skills"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {previewItem.sampleSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[#E2E8F0] bg-[#F4F6FA] px-2.5 py-1 text-[11px] font-bold text-[#0B1120]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t("closePreview")}
              </button>
              <button
                type="button"
                disabled={creatingId === previewItem.id}
                onClick={() => handleUseTemplate(previewItem.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1120] px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {creatingId === previewItem.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>
                  {creatingId === previewItem.id
                    ? t("creating")
                    : `${t("useTemplate")} (${locale.toUpperCase()})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
