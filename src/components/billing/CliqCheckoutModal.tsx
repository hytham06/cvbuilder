"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  FileText,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ALLOWED_RECEIPT_MIMES } from "@/lib/validation";
import type { PaymentPlan, PaymentRow } from "@/types/database";

interface CliqCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  userId?: string;
}

type CheckoutStep = 1 | 2 | "success";

interface ReceiptPreviewState {
  path: string;
  fileName: string;
  fileSizeKb: number;
  previewUrl: string | null;
  isPdf: boolean;
}

export function CliqCheckoutModal({
  open,
  onClose,
  userId,
}: CliqCheckoutModalProps) {
  const t = useTranslations("billing");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const cliqAlias = process.env.NEXT_PUBLIC_CLIQ_ALIAS || "HYTHAM079";
  const cliqBank = t("cliqWalletName");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<CheckoutStep>(1);
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan>("monthly_pro");
  const [senderName, setSenderName] = useState("");
  const [cliqReference, setCliqReference] = useState("");
  const [receipt, setReceipt] = useState<ReceiptPreviewState | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<PaymentRow | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  const handleClose = useCallback(() => {
    setError(null);
    setStep(1);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/payments")
      .then((res) => (res.ok ? res.json() : { payments: [] }))
      .then((data: { payments?: PaymentRow[] }) => {
        if (active && Array.isArray(data.payments)) {
          setPayments(data.payments);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (receipt?.previewUrl) {
        URL.revokeObjectURL(receipt.previewUrl);
      }
    };
  }, [receipt]);

  if (!open || typeof document === "undefined") return null;

  const amountFormatted = selectedPlan === "single_pass" ? "2.00" : "5.00";
  const pendingPayment = payments.find((p) => p.status === "pending") ?? null;

  function clearReceipt() {
    if (receipt?.previewUrl) {
      URL.revokeObjectURL(receipt.previewUrl);
    }
    setReceipt(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleCopyAlias() {
    try {
      await navigator.clipboard.writeText(cliqAlias);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function processReceiptFile(file: File) {
    setError(null);

    const ext = ALLOWED_RECEIPT_MIMES[file.type];
    if (!ext || file.size > 5 * 1024 * 1024) {
      setError(t("receiptFileError"));
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      let ownerId = userId;
      if (!ownerId) {
        const { data } = await supabase.auth.getUser();
        ownerId = data.user?.id;
      }
      if (!ownerId) {
        setError(tCommon("errorGeneric"));
        setUploading(false);
        return;
      }

      const path = `${ownerId}/receipt-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("payment-receipts")
        .upload(path, file, { upsert: true });

      if (uploadError) {
        setError(uploadError.message);
        setUploading(false);
        return;
      }

      if (receipt?.previewUrl) {
        URL.revokeObjectURL(receipt.previewUrl);
      }

      const isPdf = file.type === "application/pdf";
      const previewUrl = isPdf ? null : URL.createObjectURL(file);

      setReceipt({
        path,
        fileName: file.name,
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        previewUrl,
        isPdf,
      });
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processReceiptFile(file);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processReceiptFile(file);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (senderName.trim().length < 2) {
      setError(t("senderRequiredError"));
      return;
    }

    if (!cliqReference.trim() && !receipt?.path) {
      setError(t("proofRequiredError"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: selectedPlan,
          senderName: senderName.trim(),
          cliqReference: cliqReference.trim() || undefined,
          receiptPath: receipt?.path ?? null,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        payment?: PaymentRow;
        code?: string;
        error?: string;
      };

      if (!res.ok || !payload.payment) {
        if (payload.code === "PROOF_REQUIRED") {
          setError(t("proofRequiredError"));
        } else if (payload.code === "SENDER_REQUIRED") {
          setError(t("senderRequiredError"));
        } else {
          setError(payload.error ?? tCommon("errorGeneric"));
        }
        setSubmitting(false);
        return;
      }

      setPayments((prev) => [payload.payment!, ...prev]);
      setLastSubmitted(payload.payment);
      setSenderName("");
      setCliqReference("");
      clearReceipt();
      setStep("success");
    } catch {
      setError(tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090D16]/70 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cliq-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_32px_80px_-20px_rgba(9,13,22,0.45)] my-auto">
        {/* Always-Visible Sticky Top Header + Step Indicator */}
        <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-5 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="cliq-modal-title"
                className="text-lg font-bold text-slate-900 sm:text-xl"
              >
                {t("modalTitle")}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t("modalSubtitle")}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={tCommon("cancel")}
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {step !== "success" && (
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  step === 1
                    ? "bg-[#090D16] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{t("step1Label")}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(2);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  step === 2
                    ? "bg-[#090D16] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{t("step2Label")}</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="space-y-5">
          {/* Existing Pending Payment Notice (anti-duplicate UX) */}
          {pendingPayment && step !== "success" && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-amber-950">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">{t("pendingBannerTitle")}</p>
                <p className="mt-0.5 text-amber-900/90">
                  {t("pendingBannerDesc", {
                    amount: Number(pendingPayment.amount_jod).toFixed(2),
                    plan: t(`plans.${pendingPayment.plan}.title`),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* STEP 1: CHOOSE PLAN */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {(["single_pass", "monthly_pro"] as const).map((planId) => {
                  const isSelected = selectedPlan === planId;
                  const isProPlan = planId === "monthly_pro";
                  const features = t.raw(`plans.${planId}.features`) as string[];

                  return (
                    <button
                      key={planId}
                      type="button"
                      onClick={() => setSelectedPlan(planId)}
                      className={`relative flex flex-col rounded-2xl border-2 p-5 text-start transition cursor-pointer ${
                        isSelected
                          ? "border-[#090D16] bg-[#090D16]/[0.03] shadow-md"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isProPlan
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {isProPlan && (
                            <Crown className="h-3 w-3 text-amber-600" />
                          )}
                          {t(`plans.${planId}.badge`)}
                        </span>

                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                            isSelected
                              ? "border-[#090D16] bg-[#090D16] text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold text-slate-900">
                        {t(`plans.${planId}.title`)}
                      </h3>

                      <div className="mt-2 flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-[#090D16]">
                          {t(`plans.${planId}.price`)}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {t(`plans.${planId}.period`)}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {t(`plans.${planId}.desc`)}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-slate-200/70 pt-3.5 text-xs text-slate-700">
                        {features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(2);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#090D16] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] cursor-pointer"
              >
                <span>{t("continueToTransfer")}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          )}

          {/* STEP 2: CLIQ TRANSFER & RECEIPT UPLOAD */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Selected plan mini-bar */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {t(`plans.${selectedPlan}.title`)}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="font-extrabold text-[#090D16]">
                    {amountFormatted} {tCommon("jod")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#090D16] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                  <span>{t("changePlan")}</span>
                </button>
              </div>

              {/* Highlighted CliQ Payment Box */}
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>{t("cliqInstructions")}</span>
                    </div>
                    <p className="mt-1 text-xs text-emerald-800/90 leading-relaxed">
                      {t("cliqInstructionsHint")}
                    </p>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl bg-white/90 px-3.5 py-2.5 border border-emerald-200/80">
                    <span className="block text-[11px] font-medium text-slate-500">
                      {t("amountLabel")}
                    </span>
                    <span className="mt-0.5 block text-lg font-extrabold text-emerald-800">
                      {amountFormatted} {tCommon("jod")}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/90 px-3.5 py-2.5 border border-emerald-200/80">
                    <span className="block text-[11px] font-medium text-slate-500">
                      {t("cliqBankLabel")}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <Building2 className="h-4 w-4 text-emerald-700" />
                      {cliqBank}
                    </span>
                  </div>
                </div>

                {/* CliQ Alias + One-Click Copy */}
                <div className="flex flex-col gap-2.5 rounded-xl bg-white p-3.5 border border-emerald-300/80 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-[11px] font-medium text-slate-500">
                      {t("cliqAliasLabel")}
                    </span>
                    <code
                      dir="ltr"
                      className="mt-0.5 block text-lg font-extrabold tracking-wider text-slate-900"
                    >
                      {cliqAlias}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyAlias}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:w-auto cursor-pointer ${
                      copied
                        ? "bg-emerald-600 text-white"
                        : "bg-[#090D16] text-white hover:bg-slate-800"
                    }`}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>{copied ? t("copied") : t("copyAlias")}</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Confirmation Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="cliq-sender-name"
                    className="block text-xs font-bold text-slate-800"
                  >
                    {t("senderName")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cliq-sender-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={t("senderNamePlaceholder")}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cliq-reference"
                    className="block text-xs font-bold text-slate-800"
                  >
                    {t("cliqReference")}
                  </label>
                  <input
                    id="cliq-reference"
                    type="text"
                    dir="ltr"
                    value={cliqReference}
                    onChange={(e) => setCliqReference(e.target.value)}
                    placeholder={t("cliqReferencePlaceholder")}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
                  />
                </div>

                {/* Modern Drag-and-Drop / Tap-to-Upload Receipt Zone */}
                <div>
                  <span className="block text-xs font-bold text-slate-800">
                    {t("receiptLabel")}
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                  />

                  {!receipt ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => !uploading && fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`mt-1.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition cursor-pointer ${
                        isDragging
                          ? "border-[#090D16] bg-[#090D16]/5"
                          : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50"
                      }`}
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-7 w-7 animate-spin text-[#090D16]" />
                          <p className="mt-2 text-xs font-semibold text-slate-700">
                            {t("uploadingReceipt")}
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#090D16] shadow-xs border border-slate-200">
                            <UploadCloud className="h-5 w-5" />
                          </div>
                          <p className="mt-2.5 text-xs font-bold text-slate-800">
                            {t("dropzoneTitle")}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {t("dropzoneHint")}
                          </p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1.5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {receipt.previewUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={receipt.previewUrl}
                            alt={receipt.fileName}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover border border-emerald-200 bg-white"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-700">
                            {receipt.isPdf ? (
                              <FileText className="h-6 w-6" />
                            ) : (
                              <ImageIcon className="h-6 w-6" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-900">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{t("receiptUploaded")}</span>
                          </p>
                          <p className="truncate text-[11px] text-slate-600">
                            {receipt.fileName} ({receipt.fileSizeKb} KB)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {t("changeReceipt")}
                        </button>
                        <button
                          type="button"
                          onClick={clearReceipt}
                          title={t("removeReceipt")}
                          aria-label={t("removeReceipt")}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting ? t("submitting") : t("submitRequest")}
                  </span>
                </button>
              </form>
            </div>
          )}

          {/* POST-SUBMISSION CONFIRMATION */}
          {step === "success" && (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {t("successTitle")}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                  {t("successSubtitle")}
                </p>
              </div>

              {lastSubmitted && (
                <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">
                      {t("selectedBadge")}
                    </span>
                    <span className="font-bold text-slate-900">
                      {t(`plans.${lastSubmitted.plan}.title`)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{t("amountLabel")}</span>
                    <span className="font-bold text-emerald-700">
                      {Number(lastSubmitted.amount_jod).toFixed(2)}{" "}
                      {tCommon("jod")}
                    </span>
                  </div>
                  {lastSubmitted.cliq_reference && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">
                        {t("cliqReference")}
                      </span>
                      <code dir="ltr" className="font-semibold text-slate-900">
                        {lastSubmitted.cliq_reference}
                      </code>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-center pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full rounded-xl bg-[#090D16] px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 sm:w-auto cursor-pointer"
                >
                  {t("doneButton")}
                </button>
              </div>
            </div>
          )}

          {/* User Payment History */}
          {payments.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold text-slate-700">
                {t("recentRequests")}
              </h3>
              <div className="mt-2.5 space-y-2">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-bold text-slate-900">
                        {t(`plans.${p.plan}.title`)}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="font-semibold text-slate-700">
                        {Number(p.amount_jod).toFixed(2)} {tCommon("jod")}
                      </span>
                      {p.cliq_reference && (
                        <>
                          <span className="text-slate-400">•</span>
                          <code dir="ltr" className="text-slate-600">
                            {p.cliq_reference}
                          </code>
                        </>
                      )}
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">
                        {new Intl.DateTimeFormat(
                          locale === "ar" ? "ar-JO" : "en-US",
                          { dateStyle: "short" }
                        ).format(new Date(p.created_at))}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        p.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : p.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t(`statuses.${p.status}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
