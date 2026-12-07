"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  Edit3,
  Eye,
  Layers,
  Loader2,
  Target,
  User,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { computeResumeAtsScore } from "@/lib/resume/ats-score";
import {
  normalizeResumeContent,
  normalizeResumeStyle,
} from "@/lib/resume/normalize";
import { PersonalInfoForm } from "@/components/editor/PersonalInfoForm";
import { DynamicSectionsForm } from "@/components/editor/DynamicSectionsForm";
import { A4PreviewPane } from "@/components/preview/A4PreviewPane";
import { CliqCheckoutModal } from "@/components/billing/CliqCheckoutModal";
import type { ResumeRow } from "@/types/database";
import type {
  ResumeContent,
  ResumeStyle,
  ResumeTemplateId,
} from "@/types/resume";

interface ResumeEditorWorkspaceProps {
  initialResume: ResumeRow;
  userId: string;
}

type SaveStatus = "saved" | "saving" | "unsaved" | "error";

export function ResumeEditorWorkspace({
  initialResume,
  userId,
}: ResumeEditorWorkspaceProps) {
  const t = useTranslations("editor");
  const router = useRouter();

  const [title, setTitle] = useState(initialResume.title);
  const [template, setTemplate] = useState<ResumeTemplateId>(
    initialResume.template
  );
  const [content, setContent] = useState<ResumeContent>(() =>
    normalizeResumeContent(initialResume.content)
  );
  const [style, setStyle] = useState<ResumeStyle>(() =>
    normalizeResumeStyle(initialResume.style)
  );

  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [editorStep, setEditorStep] = useState<"all" | "personal" | "sections">("all");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);

  const isFirstRender = useRef(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestPayloadRef = useRef({
    title,
    template,
    content,
    style,
  });

  const persistResume = useCallback(
    async (payload: {
      title: string;
      template: ResumeTemplateId;
      content: ResumeContent;
      style: ResumeStyle;
    }): Promise<boolean> => {
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/resumes/${initialResume.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: payload.title.trim() || initialResume.title,
            template: payload.template,
            content: payload.content,
            style: payload.style,
          }),
        });

        if (!res.ok) {
          setSaveStatus("error");
          return false;
        }
        setSaveStatus("saved");
        return true;
      } catch {
        setSaveStatus("error");
        return false;
      }
    },
    [initialResume.id, initialResume.title]
  );

  async function handleExportPdf() {
    setPdfError(null);
    setNeedsUpgrade(false);
    setExportingPdf(true);

    try {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      if (saveStatus === "unsaved" || saveStatus === "error") {
        const savedOk = await persistResume(latestPayloadRef.current);
        if (!savedOk) {
          setPdfError(t("pdfError"));
          setExportingPdf(false);
          return;
        }
      }

      const response = await fetch("/api/pdf/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: initialResume.id }),
      });

      if (response.status === 402) {
        setPdfError(t("insufficientCredits"));
        setNeedsUpgrade(true);
        setShowBillingModal(true);
        setExportingPdf(false);
        return;
      }

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setPdfError(errPayload.error ?? t("pdfError"));
        setExportingPdf(false);
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${(title.trim() || "resume").replace(/[\\/:*?"<>|]/g, "_")}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      router.refresh();
    } catch {
      setPdfError(t("pdfError"));
    } finally {
      setExportingPdf(false);
    }
  }

  useEffect(() => {
    latestPayloadRef.current = { title, template, content, style };

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setSaveStatus("unsaved");
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const nextPayload = { title, template, content, style };
    debounceRef.current = setTimeout(() => {
      void persistResume(nextPayload);
    }, 800);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [title, template, content, style, persistResume]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === "unsaved" || saveStatus === "saving") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  function renderSaveBadge() {
    if (saveStatus === "saving") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#090D16]" />
          <span>{t("saveStatus.saving")}</span>
        </span>
      );
    }

    if (saveStatus === "error") {
      return (
        <div className="inline-flex items-center gap-2 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{t("saveStatus.error")}</span>
          <button
            type="button"
            onClick={() => void persistResume(latestPayloadRef.current)}
            className="underline font-semibold cursor-pointer"
          >
            {t("retrySave")}
          </button>
        </div>
      );
    }

    if (saveStatus === "unsaved") {
      return (
        <span className="text-xs font-medium text-amber-600">
          {t("saveStatus.unsaved")}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <Check className="h-3.5 w-3.5" />
        <span>{t("saveStatus.saved")}</span>
      </span>
    );
  }

  const liveAtsScore = computeResumeAtsScore(content);

  return (
    <div className="flex flex-1 flex-col bg-[#F4F6FA]">
      {/* Editor Sub-header */}
      <div className="border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xl px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span className="hidden sm:inline">{t("backToDashboard")}</span>
            </Link>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label={t("backToDashboard")}
              className="min-w-0 flex-1 max-w-xs rounded-xl border border-transparent bg-[#F4F6FA] px-3 py-1.5 text-sm font-bold text-[#0B1120] outline-none transition hover:border-slate-200 focus:border-[#0B1120] focus:bg-white"
            />

            <div className="hidden sm:block shrink-0">{renderSaveBadge()}</div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                liveAtsScore >= 80
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : liveAtsScore >= 55
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>ATS {liveAtsScore}%</span>
            </span>
            <div className="sm:hidden">{renderSaveBadge()}</div>
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1120] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {exportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>
                {exportingPdf ? t("exportingPdf") : t("exportPdf")}
              </span>
            </button>
          </div>
        </div>

        {pdfError && (
          <div className="mx-auto mt-2 flex max-w-[1600px] flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
            <span>{pdfError}</span>
            <div className="flex items-center gap-3">
              {needsUpgrade && (
                <button
                  type="button"
                  onClick={() => setShowBillingModal(true)}
                  className="rounded-lg bg-[#090D16] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  {t("upgradeNow")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setPdfError(null)}
                className="font-bold underline cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Mobile Tab Switcher */}
        <div className="mt-2.5 grid grid-cols-2 gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              mobileTab === "edit"
                ? "bg-[#090D16] text-white shadow-xs"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{t("tabEdit")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              mobileTab === "preview"
                ? "bg-[#090D16] text-white shadow-xs"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t("tabPreview")}</span>
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 lg:grid lg:grid-cols-2 lg:overflow-hidden lg:h-[calc(100vh-112px)]">
        {/* Left / Start: Form Editor */}
        <div
          className={`overflow-y-auto bg-[#F4F6FA] p-4 sm:p-6 space-y-4 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto max-w-2xl space-y-4 pb-8">
            {/* Stepped Section Focus Bar */}
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xs">
              <button
                type="button"
                onClick={() => setEditorStep("all")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  editorStep === "all"
                    ? "bg-[#0B1120] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{t("tabEdit")}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorStep("personal")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  editorStep === "personal"
                    ? "bg-[#0B1120] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>{t("personal.title")}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorStep("sections")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  editorStep === "sections"
                    ? "bg-[#0B1120] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{t("sections.experience")} &amp; AI</span>
              </button>
            </div>

            {(editorStep === "all" || editorStep === "personal") && (
              <PersonalInfoForm
                userId={userId}
                template={template}
                value={content.personalInfo}
                onChange={(personalInfo) =>
                  setContent((prev) => ({ ...prev, personalInfo }))
                }
              />
            )}

            {(editorStep === "all" || editorStep === "sections") && (
              <DynamicSectionsForm
                template={template}
                content={content}
                onChange={setContent}
              />
            )}
          </div>
        </div>

        {/* Right / End: Live A4 Preview & Style Controls */}
        <div
          className={`border-s border-slate-200 overflow-hidden ${
            mobileTab === "preview"
              ? "block min-h-[75vh]"
              : "hidden lg:block lg:h-full"
          }`}
        >
          <A4PreviewPane
            template={template}
            content={content}
            style={style}
            onTemplateChange={setTemplate}
            onStyleChange={setStyle}
          />
        </div>
      </div>

      <CliqCheckoutModal
        open={showBillingModal}
        onClose={() => setShowBillingModal(false)}
        userId={userId}
      />
    </div>
  );
}
