"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { CliqCheckoutModal } from "@/components/billing/CliqCheckoutModal";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceContext";
import type { ProfileRow } from "@/types/database";

interface WorkspaceShellProps {
  profile: ProfileRow | null;
  userEmail: string | null;
  isPro: boolean;
  children: ReactNode;
}

export function WorkspaceShell({
  profile,
  userEmail,
  isPro,
  children,
}: WorkspaceShellProps) {
  const tSide = useTranslations("workspace.sidebar");
  const tBread = useTranslations("workspace.breadcrumbs");
  const tCredits = useTranslations("dashboard.credits");
  const tNav = useTranslations("nav");
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    href: string;
    fromPathname: string;
  } | null>(null);

  const effectivePath =
    pendingNav && pendingNav.fromPathname === pathname
      ? pendingNav.href
      : pathname;

  const navItems = [
    {
      href: "/dashboard",
      label: tSide("overview"),
      icon: LayoutDashboard,
      active: effectivePath === "/dashboard",
    },
    {
      href: "/dashboard/ats-scanner",
      label: tSide("atsScanner"),
      icon: Target,
      active: effectivePath.startsWith("/dashboard/ats-scanner"),
    },
    {
      href: "/dashboard/templates",
      label: tSide("templates"),
      icon: LayoutTemplate,
      active: effectivePath.startsWith("/dashboard/templates"),
    },
    {
      href: "/dashboard/billing",
      label: tSide("billing"),
      icon: CreditCard,
      active: effectivePath.startsWith("/dashboard/billing"),
    },
  ];

  function getCurrentBreadcrumb() {
    if (effectivePath.startsWith("/dashboard/ats-scanner"))
      return tBread("atsScanner");
    if (effectivePath.startsWith("/dashboard/templates"))
      return tBread("templates");
    if (effectivePath.startsWith("/dashboard/billing")) return tBread("billing");
    return tBread("overview");
  }

  const displayName =
    profile?.full_name?.trim() || userEmail?.split("@")[0] || "CVBuilder";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

  function renderCreditsPill() {
    if (!profile) return null;
    if (isPro) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Crown className="h-3.5 w-3.5 text-emerald-600" />
          {tCredits("proActive")}
        </span>
      );
    }
    if (profile.paid_download_credits > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          {tCredits("paidCredits", { count: profile.paid_download_credits })}
        </span>
      );
    }
    if (profile.free_downloads_remaining > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-semibold text-slate-700">
          {tCredits("freeCredits", { count: profile.free_downloads_remaining })}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
        {tCredits("noCredits")}
      </span>
    );
  }

  function renderSidebarContent(isMobile = false) {
    const isSlim = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col bg-[#0B1120] text-slate-200">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-emerald-400 text-xs font-extrabold text-[#0B1120] shadow-sm">
              CV
            </div>
            {!isSlim && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-extrabold tracking-tight text-white">
                  CVBuilder
                </span>
                <span className="block text-[10px] font-semibold text-emerald-400">
                  {isPro ? tSide("proBadge") : tSide("freeBadge")}
                </span>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={isSlim ? tSide("expand") : tSide("collapse")}
              title={isSlim ? tSide("expand") : tSide("collapse")}
              className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {isSlim ? (
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              ) : (
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => {
                  if (item.href !== pathname) {
                    setPendingNav({ href: item.href, fromPathname: pathname });
                  }
                  setMobileOpen(false);
                }}
                title={isSlim ? item.label : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  item.active
                    ? "bg-white/12 text-white shadow-xs ring-1 ring-white/10"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                } ${isSlim ? "justify-center px-2" : ""}`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    item.active
                      ? "text-emerald-400"
                      : "text-slate-400 group-hover:text-white"
                  }`}
                />
                {!isSlim && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}

          {profile?.role === "admin" && (
            <Link
              href="/admin/payments"
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              title={isSlim ? tSide("adminPayments") : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/15 hover:text-indigo-200 ${
                isSlim ? "justify-center px-2" : ""
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {!isSlim && (
                <span className="truncate">{tSide("adminPayments")}</span>
              )}
            </Link>
          )}
        </nav>

        {/* Bottom Upgrade Card (Free users only) */}
        {!isPro && !isSlim && (
          <div className="p-3">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-blue-600/20 via-[#111A2E] to-emerald-500/15 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Crown className="h-4 w-4 text-emerald-400" />
                <span>{tSide("upgradeCardTitle")}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                {tSide("upgradeCardDesc")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setShowBilling(true);
                }}
                className="mt-3 w-full rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#0B1120] transition hover:bg-emerald-300 cursor-pointer"
              >
                {tSide("upgradeCta")}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <WorkspaceProvider value={{ profile, userEmail, isPro }}>
      <div className="min-h-screen flex bg-[#F4F6FA] text-[#0B1120]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-e border-slate-900/10 transition-all duration-200 ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#0B1120]/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-68 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Breadcrumb + Utility Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex lg:hidden rounded-xl border border-[#E2E8F0] bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline font-medium text-slate-400">
                {tBread("workspace")}
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="truncate font-extrabold text-[#0B1120]">
                {getCurrentBreadcrumb()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:block">{renderCreditsPill()}</div>

            {!isPro && (
              <button
                type="button"
                onClick={() => setShowBilling(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#0B1120] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 cursor-pointer"
              >
                <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
                <span>{tNav("upgrade")}</span>
              </button>
            )}

            <LocaleSwitcher />

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1120] transition hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0B1120] text-[10px] font-extrabold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate md:inline">
                  {displayName}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute end-0 mt-2 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl z-40">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-bold text-[#0B1120]">
                      {displayName}
                    </p>
                    {userEmail && (
                      <p className="truncate text-[11px] text-slate-500">
                        {userEmail}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{tNav("logout")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <CliqCheckoutModal
        open={showBilling}
        onClose={() => setShowBilling(false)}
        userId={profile?.id}
      />
      </div>
    </WorkspaceProvider>
  );
}
