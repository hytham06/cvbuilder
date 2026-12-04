"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Palette, ZoomIn, ZoomOut } from "lucide-react";
import { RESUME_FONT_OPTIONS } from "@/lib/fonts";
import { ResumeDocument } from "@/components/preview/ResumeDocument";
import {
  ATS_ACCENT_PRESETS,
  type ResumeContent,
  type ResumeFontFamily,
  type ResumeFontSize,
  type ResumeSpacing,
  type ResumeStyle,
  type ResumeTemplateId,
} from "@/types/resume";

interface A4PreviewPaneProps {
  template: ResumeTemplateId;
  content: ResumeContent;
  style: ResumeStyle;
  onTemplateChange: (template: ResumeTemplateId) => void;
  onStyleChange: (style: ResumeStyle) => void;
}

// 210mm in CSS pixels at 96dpi (~793.7px)
const A4_WIDTH_PX = 794;

export function A4PreviewPane({
  template,
  content,
  style,
  onTemplateChange,
  onStyleChange,
}: A4PreviewPaneProps) {
  const t = useTranslations("editor.style");
  const tDashboard = useTranslations("dashboard.templates");
  const locale = useLocale();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(0.65);
  const [zoomMode, setZoomMode] = useState<"fit" | "actual">("fit");
  const [showStyleBar, setShowStyleBar] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const available = Math.max(280, el.clientWidth - 32);
      const nextScale = Math.min(1, available / A4_WIDTH_PX);
      setFitScale(Number(nextScale.toFixed(3)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeScale = zoomMode === "actual" ? 1 : fitScale;

  return (
    <div className="flex h-full flex-col bg-slate-200/70">
      {/* Customization Header Bar */}
      <div className="border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowStyleBar((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <Palette className="h-4 w-4 text-[#1e3a5f]" />
            <span>{t("title")}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setZoomMode((prev) => (prev === "fit" ? "actual" : "fit"))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {zoomMode === "fit" ? (
                <>
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>{t("zoomActual")}</span>
                </>
              ) : (
                <>
                  <ZoomOut className="h-3.5 w-3.5" />
                  <span>{t("zoomFit")}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {showStyleBar && (
          <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Template */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500">
                {t("template")}
              </label>
              <select
                value={template}
                onChange={(e) =>
                  onTemplateChange(e.target.value as ResumeTemplateId)
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1e3a5f]"
              >
                <option value="arabic-rtl">{tDashboard("arabic-rtl")}</option>
                <option value="english-ltr">{tDashboard("english-ltr")}</option>
                <option value="bilingual">{tDashboard("bilingual")}</option>
              </select>
            </div>

            {/* Font Family */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500">
                {t("fontFamily")}
              </label>
              <select
                value={style.fontFamily}
                onChange={(e) =>
                  onStyleChange({
                    ...style,
                    fontFamily: e.target.value as ResumeFontFamily,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1e3a5f]"
              >
                {RESUME_FONT_OPTIONS.map((font) => (
                  <option key={font.id} value={font.id}>
                    {locale === "ar" ? font.labelAr : font.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size & Spacing */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  {t("fontSize")}
                </label>
                <select
                  value={style.fontSize}
                  onChange={(e) =>
                    onStyleChange({
                      ...style,
                      fontSize: e.target.value as ResumeFontSize,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1e3a5f]"
                >
                  <option value="sm">{t("sizes.sm")}</option>
                  <option value="md">{t("sizes.md")}</option>
                  <option value="lg">{t("sizes.lg")}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500">
                  {t("spacing")}
                </label>
                <select
                  value={style.spacing}
                  onChange={(e) =>
                    onStyleChange({
                      ...style,
                      spacing: e.target.value as ResumeSpacing,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1e3a5f]"
                >
                  <option value="compact">{t("spacings.compact")}</option>
                  <option value="normal">{t("spacings.normal")}</option>
                  <option value="relaxed">{t("spacings.relaxed")}</option>
                </select>
              </div>
            </div>

            {/* Accent Color */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500">
                {t("accentColor")}
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {ATS_ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    title={preset.name}
                    onClick={() =>
                      onStyleChange({ ...style, accentColor: preset.value })
                    }
                    style={{ backgroundColor: preset.value }}
                    className={`h-6 w-6 rounded-full border-2 transition cursor-pointer ${
                      style.accentColor.toLowerCase() ===
                      preset.value.toLowerCase()
                        ? "border-slate-900 scale-110"
                        : "border-white shadow-xs"
                    }`}
                    aria-label={preset.name}
                  />
                ))}
                <input
                  type="color"
                  value={style.accentColor}
                  onChange={(e) =>
                    onStyleChange({ ...style, accentColor: e.target.value })
                  }
                  aria-label={t("accentColor")}
                  className="h-6 w-7 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Scaled A4 Sheet */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start"
      >
        <div
          style={{
            width: `${A4_WIDTH_PX * activeScale}px`,
            minHeight: `${1123 * activeScale}px`,
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              transform: `scale(${activeScale})`,
              transformOrigin: "top left",
              width: "210mm",
            }}
            dir="ltr"
            className="shadow-lg ring-1 ring-slate-300/80 bg-white"
          >
            <ResumeDocument
              template={template}
              content={content}
              style={style}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
