"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ResumeRow } from "@/types/database";

interface AtsScannerClientProps {
  resumes: ResumeRow[];
}

interface AtsScanResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  tips: string[];
}

export function AtsScannerClient({ resumes }: AtsScannerClientProps) {
  const t = useTranslations("workspace.ats");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [selectedResumeId, setSelectedResumeId] = useState(
    resumes[0]?.id ?? ""
  );
  const [jobDescription, setJobDescription] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AtsScanResult | null>(null);

  async function handleScan(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedResumeId) return;
    if (jobDescription.trim().length < 40) {
      setError(t("minCharsError"));
      return;
    }

    setScanning(true);
    try {
      const res = await fetch("/api/ai/ats-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResumeId,
          jobDescription: jobDescription.trim(),
          language: locale === "en" ? "en" : "ar",
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        result?: AtsScanResult;
        error?: string;
      };

      if (!res.ok || !payload.result) {
        setError(payload.error ?? tCommon("errorGeneric"));
        return;
      }

      setResult(payload.result);
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setScanning(false);
    }
  }

  const gaugeRadius = 54;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const score = result?.score ?? 0;
  const gaugeColor =
    score >= 80 ? "#10B981" : score >= 55 ? "#2563EB" : "#F59E0B";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <Target className="h-3.5 w-3.5" />
          {t("badge")}
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{t("subtitle")}</p>
      </div>

      {resumes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {t("noResumes")}
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1120] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <span>{tCommon("back")}</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Input Panel */}
          <form
            onSubmit={handleScan}
            className="lg:col-span-6 space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs"
          >
            <div>
              <label
                htmlFor="ats-resume-select"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                {t("selectResume")}
              </label>
              <select
                id="ats-resume-select"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] px-3.5 py-2.5 text-sm font-bold text-[#0B1120] outline-none transition focus:border-[#0B1120] focus:bg-white"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ats-job-desc"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                {t("jobDescription")}
              </label>
              <textarea
                id="ats-job-desc"
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={t("jobDescriptionPlaceholder")}
                className="mt-2 w-full rounded-2xl border border-[#E2E8F0] bg-[#F4F6FA] p-4 text-sm leading-relaxed text-[#0B1120] outline-none transition focus:border-[#0B1120] focus:bg-white"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={scanning}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1120] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {scanning ? (
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              ) : (
                <Sparkles className="h-4 w-4 text-emerald-400" />
              )}
              <span>{scanning ? t("scanning") : t("runScan")}</span>
            </button>
          </form>

          {/* Results Panel */}
          <div className="lg:col-span-6 space-y-5">
            {!result ? (
              <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B1120] text-emerald-400 shadow-sm">
                  <Target className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-[#0B1120]">
                  {t("emptyResultTitle")}
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                  {t("emptyResultDesc")}
                </p>
              </div>
            ) : (
              <>
                {/* Score Gauge Hero Card */}
                <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-[#E2E8F0] bg-[#0B1120] p-6 text-white sm:flex-row">
                  <div className="text-center sm:text-start">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      {t("scoreTitle")}
                    </p>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-300">
                      {t("scoreHint")}
                    </p>
                    <Link
                      href={`/editor/${selectedResumeId}`}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#0B1120] transition hover:bg-emerald-300"
                    >
                      <span>{t("editResumeCta")}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>
                  </div>

                  <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                    <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
                      <circle
                        cx="64"
                        cy="64"
                        r={gaugeRadius}
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="10"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r={gaugeRadius}
                        fill="none"
                        stroke={gaugeColor}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={gaugeCircumference}
                        strokeDashoffset={
                          gaugeCircumference * (1 - score / 100)
                        }
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-white">
                        {score}%
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        ATS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Matched Keywords */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>
                      {t("matchedKeywords")} ({result.matchedKeywords.length})
                    </span>
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>
                      {t("missingKeywords")} ({result.missingKeywords.length})
                    </span>
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actionable Tips */}
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1120]">
                    <Lightbulb className="h-4 w-4 text-blue-600" />
                    <span>{t("tipsTitle")}</span>
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {result.tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                      >
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-extrabold text-blue-700">
                          {idx + 1}
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
