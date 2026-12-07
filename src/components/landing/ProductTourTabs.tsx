"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  FileCheck2,
  LayoutTemplate,
  Sparkles,
  Target,
  AlertTriangle,
} from "lucide-react";

interface ProductTourTabsProps {
  locale: "ar" | "en";
}

type TourTabId = "studio" | "matcher" | "templates";

export function ProductTourTabs({ locale }: ProductTourTabsProps) {
  const isAr = locale === "ar";
  const [activeTab, setActiveTab] = useState<TourTabId>("studio");

  const tabs: {
    id: TourTabId;
    label: string;
    sublabel: string;
    icon: typeof Sparkles;
  }[] = [
    {
      id: "studio",
      label: isAr ? "استوديو السيرة بالذكاء الاصطناعي" : "AI Resume Studio",
      sublabel: isAr ? "تحرير فوري ومعاينة A4" : "Live split-screen editor",
      icon: Sparkles,
    },
    {
      id: "matcher",
      label: isAr ? "فاحص التوافق مع الوظيفة ATS" : "ATS Job Matcher",
      sublabel: isAr ? "تحليل الكلمات المفتاحية" : "Keyword gap analysis",
      icon: Target,
    },
    {
      id: "templates",
      label: isAr ? "قوالب تنفيذية معتمدة" : "Executive Templates",
      sublabel: isAr ? "عربي RTL وإنجليزي وثنائي" : "RTL, LTR & Bilingual A4",
      icon: LayoutTemplate,
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          {isAr ? "جولة تفاعلية داخل المنصة" : "Interactive Product Tour"}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B1120] sm:text-3xl">
          {isAr
            ? "مساحة عمل متكاملة من الكتابة حتى اجتياز الفرز الآلي"
            : "One unified workspace from drafting to ATS approval"}
        </h2>
      </div>

      {/* Tab Selector */}
      <div className="mx-auto mt-8 grid max-w-3xl gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xs sm:grid-cols-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-start transition cursor-pointer ${
                isActive
                  ? "text-white"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#0B1120]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="product-tour-active-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#0B1120] shadow-sm"
                />
              )}
              <span
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  isActive
                    ? "bg-white/10 text-emerald-400"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="relative z-10 min-w-0">
                <span className="block truncate text-xs font-bold">
                  {tab.label}
                </span>
                <span
                  className={`block truncate text-[11px] ${
                    isActive ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {tab.sublabel}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Mockup Canvas */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-[0_24px_60px_-28px_rgba(11,17,32,0.18)]">
        {/* Browser Chrome */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <div className="rounded-md border border-[#E2E8F0] bg-white px-3 py-0.5 text-[11px] font-medium text-slate-500">
            buildercv-ats.netlify.app/dashboard
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "studio" && (
            <motion.div
              key="studio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid gap-6 p-6 lg:grid-cols-12"
            >
              {/* Before / After AI Rewrite */}
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isAr ? "تحسين فوري عبر Gemini AI" : "One-Click Gemini AI Rewrite"}
                </div>

                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                    {isAr ? "قبل التحسين (صياغة عامة)" : "Before (Generic Bullet)"}
                  </span>
                  <p className="mt-1.5 text-sm text-slate-700">
                    {isAr
                      ? "عملت على تطوير واجهات الموقع وتحسين سرعة الصفحات مع الفريق."
                      : "Worked on website frontend pages and helped improve loading speed with the team."}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {isAr ? "بعد التحسين (متوافق مع ATS)" : "After (ATS-Optimized Impact)"}
                    </span>
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      +42% ATS Match
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0B1120]">
                    {isAr
                      ? "قدت إعادة هندسة واجهات Next.js لـ 45 ألف مستخدم نشط، مما خفّض زمن التحميل بنسبة 38% ورفع معدل التحويل بنسبة 19%."
                      : "Architected Next.js frontend workflows for 45K+ monthly active users, reducing LCP load time by 38% and boosting conversion by 19%."}
                  </p>
                </div>
              </div>

              {/* Crisp A4 Live Preview Mockup */}
              <div className="lg:col-span-6 rounded-2xl border border-[#E2E8F0] bg-[#F4F6FA] p-5">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <p className="text-sm font-extrabold text-[#0B1120]">
                        {isAr ? "سارة المنصور" : "Sara Al-Mansour"}
                      </p>
                      <p className="text-xs font-semibold text-blue-600">
                        {isAr ? "مهندسة برمجيات أولى · عمّان" : "Senior Software Engineer · Amman"}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <FileCheck2 className="h-3.5 w-3.5" />
                      A4 PDF
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2 w-24 rounded bg-[#0B1120]" />
                    <div className="h-1.5 w-full rounded bg-slate-200" />
                    <div className="h-1.5 w-11/12 rounded bg-slate-200" />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {["Next.js", "TypeScript", "PostgreSQL", "System Design", "AWS"].map(
                      (skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#E2E8F0] bg-[#F4F6FA] px-2 py-0.5 text-[10px] font-bold text-slate-700"
                        >
                          {skill}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "matcher" && (
            <motion.div
              key="matcher"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid items-center gap-6 p-6 lg:grid-cols-12"
            >
              {/* Radial Gauge Card */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#0B1120] p-6 text-center text-white">
                <div className="relative flex h-32 w-32 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={264}
                      strokeDashoffset={264 * (1 - 0.94)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-white">94%</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      ATS Match
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-300">
                  {isAr
                    ? "توافق ممتاز مع متطلبات الوظيفة المستهدفة"
                    : "Strong alignment with target job requirements"}
                </p>
              </div>

              {/* Keywords Breakdown */}
              <div className="lg:col-span-8 space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {isAr ? "الكلمات المفتاحية المتطابقة (8)" : "Matched Keywords (8)"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      "React",
                      "TypeScript",
                      "REST APIs",
                      "Agile",
                      "SQL",
                      "CI/CD",
                      "Tailwind CSS",
                      "Bilingual",
                    ].map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    {isAr ? "كلمات مفقودة يُنصح بإضافتها (3)" : "Missing Keywords to Add (3)"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {["GraphQL", "Docker", "Unit Testing"].map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold text-amber-900"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "templates" && (
            <motion.div
              key="templates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid gap-5 p-6 sm:grid-cols-3"
            >
              {[
                {
                  badge: "Arabic RTL",
                  title: isAr ? "عربي احترافي (RTL)" : "Arabic Professional",
                  tag: isAr ? "الأردن والخليج" : "Jordan & Gulf",
                },
                {
                  badge: "English LTR",
                  title: isAr ? "إنجليزي قياسي (LTR)" : "English Executive",
                  tag: isAr ? "شركات التقنية" : "Tech & Multinational",
                },
                {
                  badge: "AR + EN",
                  title: isAr ? "ثنائي اللغة (Bilingual)" : "Bilingual Dual-Lang",
                  tag: isAr ? "توافق مزدوج" : "Dual-Market Ready",
                },
              ].map((tpl) => (
                <div
                  key={tpl.badge}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6FA] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-[#0B1120] px-2 py-0.5 text-[10px] font-bold text-white">
                      {tpl.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {tpl.tag}
                    </span>
                  </div>
                  <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 space-y-2">
                    <div className="h-2.5 w-2/3 rounded bg-[#0B1120]" />
                    <div className="h-1.5 w-1/2 rounded bg-blue-500/70" />
                    <div className="space-y-1 pt-2 border-t border-slate-100">
                      <div className="h-1.5 w-full rounded bg-slate-200" />
                      <div className="h-1.5 w-10/12 rounded bg-slate-200" />
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-extrabold text-[#0B1120]">
                    {tpl.title}
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
