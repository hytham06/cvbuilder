"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Loader2, Pencil, Sparkles, X } from "lucide-react";
import type { AiActionType, AppLocale } from "@/types/database";

interface AiImproveControlProps {
  text: string;
  actionType: AiActionType;
  language: AppLocale;
  context?: string;
  onAccept: (improvedText: string) => void;
}

export function AiImproveControl({
  text,
  actionType,
  language,
  context,
  onAccept,
}: AiImproveControlProps) {
  const t = useTranslations("ai");
  const tCommon = useTranslations("common");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [quota, setQuota] = useState<{
    remaining: number;
    limit: number;
  } | null>(null);

  async function handleImprove() {
    setError(null);
    if (!text.trim()) {
      setError(t("emptyText"));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          actionType,
          language,
          context,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        improvedText?: string;
        remaining?: number;
        limit?: number;
        code?: string;
        error?: string;
      };

      if (res.status === 429 || payload.code === "RATE_LIMITED") {
        setError(t("rateLimited", { limit: payload.limit ?? 20 }));
        setLoading(false);
        return;
      }

      if (
        payload.code === "AI_SERVICE_ERROR" ||
        payload.code === "AI_UNAVAILABLE"
      ) {
        setError(t("serviceError"));
        setLoading(false);
        return;
      }

      if (!res.ok || !payload.improvedText) {
        setError(t("serviceError"));
        setLoading(false);
        return;
      }

      setSuggestion(payload.improvedText);
      setIsEditing(false);
      if (
        typeof payload.remaining === "number" &&
        typeof payload.limit === "number"
      ) {
        setQuota({ remaining: payload.remaining, limit: payload.limit });
      }
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  function handleAccept() {
    if (!suggestion) return;
    onAccept(suggestion.trim());
    setSuggestion(null);
    setIsEditing(false);
  }

  function handleReject() {
    setSuggestion(null);
    setIsEditing(false);
    setError(null);
  }

  return (
    <div className="mt-1.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={handleImprove}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/80 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>{loading ? t("improving") : t("improveButton")}</span>
        </button>

        {quota && (
          <span className="text-[11px] text-slate-500">
            {t("remainingQuota", {
              remaining: quota.remaining,
              limit: quota.limit,
            })}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
          {error}
        </div>
      )}

      {suggestion !== null && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              {t("suggestionTitle")}
            </span>
          </div>

          {isEditing ? (
            <textarea
              rows={actionType === "summary" ? 4 : 2}
              dir={language === "en" ? "ltr" : "rtl"}
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              className="w-full rounded-lg border border-indigo-300 bg-white px-2.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
          ) : (
            <p
              dir={language === "en" ? "ltr" : "rtl"}
              className="rounded-lg bg-white p-2.5 text-xs leading-relaxed text-slate-800 border border-indigo-100 whitespace-pre-line"
            >
              {suggestion}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAccept}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{t("accept")}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Pencil className="h-3 w-3" />
              <span>{t("edit")}</span>
            </button>

            <button
              type="button"
              onClick={handleReject}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t("reject")}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
