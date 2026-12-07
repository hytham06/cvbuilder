"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Link, useRouter } from "@/i18n/navigation";
import { AuthCard } from "@/components/auth/AuthCard";

export default function ResetPasswordPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function initRecoverySession() {
      try {
        // Handle implicit hash tokens (#access_token=...&refresh_token=...&type=recovery)
        if (typeof window !== "undefined" && window.location.hash) {
          const hashParams = new URLSearchParams(
            window.location.hash.replace(/^#/, "")
          );
          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (accessToken && refreshToken) {
            const { data: sessionData, error: setErr } =
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            if (!setErr && sessionData.session && mounted) {
              // Clean tokens from URL bar
              window.history.replaceState(null, "", window.location.pathname);
              setHasSession(true);
              setCheckingSession(false);
              return;
            }
          }
        }

        // Handle direct token_hash or code query params if opened directly on /reset-password
        if (typeof window !== "undefined" && window.location.search) {
          const params = new URLSearchParams(window.location.search);
          const tokenHash = params.get("token_hash");
          const code = params.get("code");

          if (tokenHash) {
            const { error: otpErr } = await supabase.auth.verifyOtp({
              type: "recovery",
              token_hash: tokenHash,
            });
            if (!otpErr && mounted) {
              window.history.replaceState(null, "", window.location.pathname);
              setHasSession(true);
              setCheckingSession(false);
              return;
            }
          } else if (code) {
            const { error: codeErr } =
              await supabase.auth.exchangeCodeForSession(code);
            if (!codeErr && mounted) {
              window.history.replaceState(null, "", window.location.pathname);
              setHasSession(true);
              setCheckingSession(false);
              return;
            }
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setHasSession(Boolean(data.session));
        setCheckingSession(false);
      } catch {
        if (!mounted) return;
        setHasSession(false);
        setCheckingSession(false);
      }
    }

    void initRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasSession(true);
        setCheckingSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError(t("passwordTooShort"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
      }, 1200);
    } catch {
      setError(tCommon("errorGeneric"));
      setLoading(false);
    }
  }

  return (
    <AuthCard title={t("resetTitle")} subtitle={t("resetSubtitle")}>
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{t("passwordUpdated")}</span>
          </div>
        )}

        {checkingSession ? (
          <div className="flex items-center justify-center py-6 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : !hasSession && !success ? (
          <div className="space-y-4 text-center">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {t("resetSessionMissing")}
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#090D16] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              {t("requestNewLink")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700"
              >
                {t("password")}
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-slate-700"
              >
                {t("confirmPassword")}
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#090D16] focus:ring-2 focus:ring-[#090D16]/12"
              />
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#090D16] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{t("updatePasswordButton")}</span>
            </button>
          </form>
        )}
      </div>
    </AuthCard>
  );
}
