"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import type { AdminPaymentView } from "@/app/api/admin/payments/route";
import type { PaymentStatus } from "@/types/database";

interface AdminPaymentsClientProps {
  initialPayments: AdminPaymentView[];
}

export function AdminPaymentsClient({
  initialPayments,
}: AdminPaymentsClientProps) {
  const t = useTranslations("adminPayments");
  const tBilling = useTranslations("billing");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [payments, setPayments] = useState<AdminPaymentView[]>(initialPayments);
  const [filter, setFilter] = useState<PaymentStatus | "all">("pending");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visiblePayments =
    filter === "all"
      ? payments
      : payments.filter((p) => p.status === filter);

  async function handleReview(
    paymentId: string,
    decision: "approved" | "rejected"
  ) {
    setError(null);
    setBusyId(paymentId);

    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          adminNotes: notesById[paymentId] ?? "",
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        payment?: AdminPaymentView;
        error?: string;
      };

      if (!res.ok || !payload.payment) {
        setError(payload.error ?? tCommon("errorGeneric"));
        setBusyId(null);
        return;
      }

      setPayments((prev) =>
        prev.map((item) =>
          item.id === paymentId
            ? {
                ...item,
                status: payload.payment!.status,
                admin_notes: payload.payment!.admin_notes,
                reviewed_at: payload.payment!.reviewed_at,
              }
            : item
        )
      );
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["pending", "approved", "rejected", "all"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                filter === tab
                  ? "bg-[#1e3a5f] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab === "all"
                ? t("filterAll")
                : tab === "pending"
                  ? t("filterPending")
                  : tab === "approved"
                    ? t("filterApproved")
                    : t("filterRejected")}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {visiblePayments.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visiblePayments.map((item) => {
            const isBusy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {item.user_full_name || item.user_email || item.user_id}
                      </span>
                      {item.user_email && (
                        <span dir="ltr" className="text-xs text-slate-500">
                          ({item.user_email})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong>{t("planLabel")}:</strong>{" "}
                        {tBilling(`plans.${item.plan}.title`)}
                      </span>
                      <span>
                        <strong>{t("amountLabel")}:</strong> {item.amount_jod}{" "}
                        {tCommon("jod")}
                      </span>
                      <span>
                        <strong>{t("senderLabel")}:</strong>{" "}
                        {item.sender_name || "—"}
                      </span>
                      <span>
                        <strong>{t("referenceLabel")}:</strong>{" "}
                        <code dir="ltr">{item.cliq_reference || "—"}</code>
                      </span>
                      <span>
                        {new Intl.DateTimeFormat(
                          locale === "ar" ? "ar-JO" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" }
                        ).format(new Date(item.created_at))}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {tBilling(`statuses.${item.status}`)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="text-xs">
                    {item.receipt_url ? (
                      <a
                        href={item.receipt_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#1e3a5f] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{t("viewReceipt")}</span>
                      </a>
                    ) : (
                      <span className="text-slate-400">{t("noReceipt")}</span>
                    )}
                  </div>

                  {item.status === "pending" ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={notesById[item.id] ?? ""}
                        onChange={(e) =>
                          setNotesById((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder={t("notesPlaceholder")}
                        className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-[#1e3a5f]"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(item.id, "approved")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        <span>{t("approve")}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(item.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>{t("reject")}</span>
                      </button>
                    </div>
                  ) : (
                    item.admin_notes && (
                      <p className="text-xs text-slate-500">
                        {item.admin_notes}
                      </p>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
