"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Sparkles,
  Wallet,
  XCircle,
} from "lucide-react";
import { CliqCheckoutModal } from "@/components/billing/CliqCheckoutModal";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import type { PaymentRow } from "@/types/database";

interface BillingPageClientProps {
  initialPayments: PaymentRow[];
}

export function BillingPageClient({ initialPayments }: BillingPageClientProps) {
  const { profile, isPro } = useWorkspace();
  const t = useTranslations("workspace.billingPage");
  const tBill = useTranslations("billing");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [showModal, setShowModal] = useState(false);

  function formatDate(iso: string) {
    try {
      return new Intl.DateTimeFormat(locale === "ar" ? "ar-JO" : "en-US", {
        dateStyle: "medium",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t("subtitle")}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1120] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] cursor-pointer"
        >
          <CreditCard className="h-4 w-4 text-emerald-400" />
          <span>{t("upgradeOrTopup")}</span>
        </button>
      </div>

      {/* Bento Summary Row */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Active Plan */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#0B1120] p-6 text-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("currentPlan")}
            </span>
            <Crown className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold">
            {isPro ? t("activePro") : t("freeTier")}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <Wallet className="h-3.5 w-3.5" />
            {t("cliqWalletBadge")}
          </p>
        </div>

        {/* Paid Credits */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t("creditsBalance")}
            </span>
            <Sparkles className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0B1120]">
            {profile?.paid_download_credits ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t("paidCreditsLabel")}</p>
        </div>

        {/* Free Credits */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t("freeCreditsLabel")}
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0B1120]">
            {profile?.free_downloads_remaining ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t("freeCreditsLabel")}</p>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="border-b border-[#E2E8F0] px-6 py-4">
          <h2 className="text-base font-extrabold text-[#0B1120]">
            {t("historyTitle")}
          </h2>
        </div>

        {initialPayments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {t("historyEmpty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 text-start">{t("colDate")}</th>
                  <th className="px-6 py-3.5 text-start">{t("colPlan")}</th>
                  <th className="px-6 py-3.5 text-start">{t("colAmount")}</th>
                  <th className="px-6 py-3.5 text-start">
                    {t("colReference")}
                  </th>
                  <th className="px-6 py-3.5 text-start">{t("colStatus")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                      {formatDate(payment.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-bold text-[#0B1120]">
                      {tBill(`plans.${payment.plan}.title`)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-extrabold text-[#0B1120]">
                      {Number(payment.amount_jod).toFixed(2)} {tCommon("jod")}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                      <code dir="ltr" className="font-mono">
                        {payment.cliq_reference || "—"}
                      </code>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {payment.status === "approved" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {tBill("statuses.approved")}
                        </span>
                      )}
                      {payment.status === "pending" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                          <Clock className="h-3.5 w-3.5" />
                          {tBill("statuses.pending")}
                        </span>
                      )}
                      {payment.status === "rejected" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" />
                          {tBill("statuses.rejected")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CliqCheckoutModal
        open={showModal}
        onClose={() => setShowModal(false)}
        userId={profile?.id}
      />
    </div>
  );
}
