"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Copy,
  Crown,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { computeResumeAtsScore } from "@/lib/resume/ats-score";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import type { ResumeRow } from "@/types/database";
import type { ResumeTemplateId } from "@/types/resume";

interface DashboardClientProps {
  initialResumes: ResumeRow[];
}

export function DashboardClient({ initialResumes }: DashboardClientProps) {
  const { profile, isPro } = useWorkspace();
  const t = useTranslations("dashboard");
  const tKpi = useTranslations("workspace.kpi");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const [resumes, setResumes] = useState<ResumeRow[]>(initialResumes);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTemplate, setNewTemplate] = useState<ResumeTemplateId>(
    locale === "en" ? "english-ltr" : "arabic-rtl"
  );
  const [creating, setCreating] = useState(false);

  // Rename modal state
  const [renameTarget, setRenameTarget] = useState<ResumeRow | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<ResumeRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  function formatDate(iso: string) {
    try {
      return new Intl.DateTimeFormat(locale === "ar" ? "ar-JO" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);

    try {
      const response = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim() || t("defaultResumeTitle"),
          template: newTemplate,
        }),
      });

      const payload = (await response.json()) as {
        resume?: ResumeRow;
        error?: string;
      };

      if (!response.ok || !payload.resume) {
        setError(payload.error ?? tCommon("errorGeneric"));
        setCreating(false);
        return;
      }

      setResumes((prev) => [payload.resume!, ...prev]);
      setShowCreateModal(false);
      setNewTitle("");
      setCreating(false);
      router.push(`/editor/${payload.resume.id}`);
    } catch {
      setError(tCommon("errorGeneric"));
      setCreating(false);
    }
  }

  async function handleDuplicate(resume: ResumeRow) {
    setError(null);
    setBusyId(resume.id);

    try {
      const response = await fetch(`/api/resumes/${resume.id}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titlePrefix: t("copyPrefix") }),
      });

      const payload = (await response.json()) as {
        resume?: ResumeRow;
        error?: string;
      };

      if (!response.ok || !payload.resume) {
        setError(payload.error ?? tCommon("errorGeneric"));
        return;
      }

      setResumes((prev) => [payload.resume!, ...prev]);
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setBusyId(null);
    }
  }

  function openRenameModal(resume: ResumeRow) {
    setRenameTarget(resume);
    setRenameValue(resume.title);
  }

  async function handleRename(e: FormEvent) {
    e.preventDefault();
    if (!renameTarget) return;
    const trimmed = renameValue.trim();
    if (!trimmed) return;

    setError(null);
    setRenaming(true);

    try {
      const response = await fetch(`/api/resumes/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });

      const payload = (await response.json()) as {
        resume?: ResumeRow;
        error?: string;
      };

      if (!response.ok || !payload.resume) {
        setError(payload.error ?? tCommon("errorGeneric"));
        setRenaming(false);
        return;
      }

      setResumes((prev) =>
        prev.map((item) =>
          item.id === payload.resume!.id ? payload.resume! : item
        )
      );
      setRenameTarget(null);
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setRenaming(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setError(null);
    setDeleting(true);

    try {
      const response = await fetch(`/api/resumes/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(payload.error ?? tCommon("errorGeneric"));
        setDeleting(false);
        return;
      }

      setResumes((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setDeleting(false);
    }
  }

  const scores = resumes.map((r) => computeResumeAtsScore(r.content));
  const bestAtsScore = scores.length > 0 ? Math.max(...scores) : 0;
  const totalCredits =
    (profile?.paid_download_credits ?? 0) +
    (profile?.free_downloads_remaining ?? 0);
  const proExpiresLabel =
    isPro && profile?.pro_expires_at
      ? formatDate(profile.pro_expires_at)
      : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/ats-scanner"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-bold text-[#0B1120] shadow-xs transition hover:border-blue-300 hover:bg-blue-50/40"
          >
            <Target className="h-4 w-4 text-blue-600" />
            <span>ATS Scanner</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1120] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t("newResume")}</span>
          </button>
        </div>
      </div>

      {/* Haulix-Inspired KPI Bento Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Total Resumes */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {tKpi("totalCvs")}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1120]">
            {resumes.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{tKpi("totalCvsSub")}</p>
        </div>

        {/* KPI 2: Best ATS Readiness Radial Gauge */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {tKpi("bestAts")}
              </span>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B1120]">
                {bestAtsScore}%
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {tKpi("bestAtsSub")}
              </p>
            </div>
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke={bestAtsScore >= 75 ? "#10B981" : "#2563EB"}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 * (1 - bestAtsScore / 100)}
                />
              </svg>
              <span className="absolute text-xs font-extrabold text-[#0B1120]">
                {bestAtsScore}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 3: Available Credits */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {tKpi("credits")}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1120]">
            {isPro ? tKpi("creditsUnlimited") : totalCredits}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isPro
              ? tKpi("creditsSubPro")
              : tKpi("creditsSubCount", {
                  paid: profile?.paid_download_credits ?? 0,
                  free: profile?.free_downloads_remaining ?? 0,
                })}
          </p>
        </div>

        {/* KPI 4: Plan Status */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#0B1120] p-5 text-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {tKpi("planStatus")}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
              <Crown className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-xl font-extrabold tracking-tight text-white">
            {isPro ? tKpi("planPro") : tKpi("planFree")}
          </p>
          <p className="mt-1.5 text-xs text-slate-300">
            {proExpiresLabel
              ? tKpi("planExpires", { date: proExpiresLabel })
              : tKpi("planUpgradeHint")}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Resumes Grid or Empty State */}
      {resumes.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white/90 p-12 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#090D16] text-emerald-400 shadow-sm">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#090D16]">
            {t("emptyTitle")}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            {t("emptyDescription")}
          </p>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#090D16] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t("createFirst")}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => {
            const isBusy = busyId === resume.id;
            const atsScore = computeResumeAtsScore(resume.content);
            return (
              <div
                key={resume.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F4F6FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0B1120]">
                      {t(`templates.${resume.template}`)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        atsScore >= 80
                          ? "bg-emerald-50 text-emerald-700"
                          : atsScore >= 55
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {atsScore}% ATS
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold tracking-tight text-[#0B1120] line-clamp-2">
                    {resume.title}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-500">
                    {t("lastUpdated")} {formatDate(resume.updated_at)}
                  </p>

                  {/* ATS Readiness Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>{tKpi("atsScoreLabel")}</span>
                      <span className="font-bold text-[#0B1120]">
                        {atsScore}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          atsScore >= 80
                            ? "bg-emerald-500"
                            : atsScore >= 55
                              ? "bg-blue-600"
                              : "bg-amber-500"
                        }`}
                        style={{ width: `${atsScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <Link
                    href={`/editor/${resume.id}`}
                    className="inline-flex items-center justify-center rounded-xl bg-[#090D16] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
                  >
                    {t("openEditor")}
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openRenameModal(resume)}
                      title={tCommon("rename")}
                      aria-label={tCommon("rename")}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDuplicate(resume)}
                      title={tCommon("duplicate")}
                      aria-label={tCommon("duplicate")}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(resume)}
                      title={tCommon("delete")}
                      aria-label={tCommon("delete")}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {t("createModalTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {t("resumeTitleLabel")}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t("resumeTitlePlaceholder")}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {t("templateLabel")}
                </label>
                <div className="mt-2 grid gap-2">
                  {(
                    ["arabic-rtl", "english-ltr", "bilingual"] as const
                  ).map((tpl) => (
                    <label
                      key={tpl}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition ${
                        newTemplate === tpl
                          ? "border-[#090D16] bg-[#090D16]/5 font-bold text-[#090D16]"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span>{t(`templates.${tpl}`)}</span>
                      <input
                        type="radio"
                        name="template"
                        value={tpl}
                        checked={newTemplate === tpl}
                        onChange={() => setNewTemplate(tpl)}
                        className="accent-[#090D16]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {tCommon("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#090D16] px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{tCommon("create")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {t("renameModalTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRename} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {t("resumeTitleLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {tCommon("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={renaming}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#090D16] px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {renaming && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{tCommon("save")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900">
              {t("deleteConfirmTitle")}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t("deleteConfirmMessage", { title: deleteTarget.title })}
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {tCommon("cancel")}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{tCommon("delete")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
