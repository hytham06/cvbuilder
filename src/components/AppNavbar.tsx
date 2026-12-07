"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CreditCard, Crown, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Link, useRouter } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { CliqCheckoutModal } from "@/components/billing/CliqCheckoutModal";
import type { ProfileRow } from "@/types/database";

interface AppNavbarProps {
  profile: ProfileRow | null;
  isPro?: boolean;
}

export function AppNavbar({ profile, isPro = false }: AppNavbarProps) {
  const tNav = useTranslations("nav");
  const tCredits = useTranslations("dashboard.credits");
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showBilling, setShowBilling] = useState(false);

  function renderCreditBadge() {
    if (!profile) return null;

    if (isPro) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
          <Crown className="h-3.5 w-3.5 text-amber-600" />
          {tCredits("proActive")}
        </span>
      );
    }

    if (profile.paid_download_credits > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          {tCredits("paidCredits", { count: profile.paid_download_credits })}
        </span>
      );
    }

    if (profile.free_downloads_remaining > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
          {tCredits("freeCredits", { count: profile.free_downloads_remaining })}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
        {tCredits("noCredits")}
      </span>
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#090D16] text-white font-extrabold text-xs tracking-tight shadow-sm">
              CV
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#090D16]">
              CVBuilder
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 sm:flex">
            <Link
              href="/dashboard"
              prefetch={true}
              className="rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-[#090D16]"
            >
              {tNav("dashboard")}
            </Link>
            {profile?.role === "admin" && (
              <Link
                href="/admin/payments"
                prefetch={true}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {tNav("adminPayments")}
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden md:block">{renderCreditBadge()}</div>
          {!isPro && (
            <button
              type="button"
              onClick={() => setShowBilling(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#090D16] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.98] cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
              <span>{tNav("upgrade")}</span>
            </button>
          )}
          <LocaleSwitcher />
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            <span className="hidden sm:inline">{tNav("logout")}</span>
          </button>
        </div>
      </div>

      <CliqCheckoutModal
        open={showBilling}
        onClose={() => setShowBilling(false)}
        userId={profile?.id}
      />
    </header>
  );
}
