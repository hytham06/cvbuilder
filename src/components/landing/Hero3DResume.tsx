"use client";

import { useRef, useState, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { CheckCircle2, FileDown, Sparkles } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";

interface Hero3DResumeProps {
  locale: AppLocale;
}

export function Hero3DResume({ locale }: Hero3DResumeProps) {
  const isAr = locale === "ar";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);
  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], [15, 85]), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, 85]), springConfig);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  }

  function handleMouseLeave() {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-[440px] py-6 sm:py-8 perspective-1200 select-none"
    >
      {/* Ambient backdrop glow behind the 3D sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-emerald-500/25 via-sky-500/20 to-indigo-500/25 blur-3xl"
      />

      <motion.div
        style={{
          rotateX: isHovered ? rotateX : 0,
          rotateY: isHovered ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        className={`relative preserve-3d ${!isHovered ? "animate-float-3d" : ""}`}
      >
        {/* Main Elevated A4 Resume Card */}
        <div
          dir={isAr ? "rtl" : "ltr"}
          className="relative overflow-hidden rounded-2xl border border-white/15 bg-white p-5 sm:p-6 text-[#090D16] shadow-[0_30px_90px_-15px_rgba(0,0,0,0.65)]"
        >
          {/* Specular mouse glare overlay */}
          <motion.div
            aria-hidden="true"
            style={{
              background: useTransform(
                [glareX, glareY],
                ([gx, gy]) =>
                  `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.45), transparent 55%)`
              ),
            }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 sm:opacity-100"
          />

          {/* Top ATS Document Header */}
          <div className="flex items-start justify-between gap-3 border-b-2 border-[#090D16] pb-3.5">
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-[#090D16] sm:text-lg">
                {isAr ? "أحمد محمد العمري" : "Ahmad Al-Omari"}
              </h3>
              <p className="text-xs font-semibold text-emerald-700">
                {isAr
                  ? "مهندس برمجيات أول — Full-Stack"
                  : "Senior Full-Stack Software Engineer"}
              </p>
              <p
                dir="ltr"
                className="mt-1.5 text-[10px] font-medium text-slate-500"
              >
                {isAr
                  ? "Amman, Jordan • +962 79 000 0000 • ahmad@cvbuilder.jo"
                  : "Amman, Jordan • +962 79 000 0000 • ahmad@cvbuilder.jo"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#090D16] text-xs font-extrabold text-white">
              A4
            </div>
          </div>

          {/* Summary Section */}
          <div className="mt-3.5 space-y-1.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#090D16]">
              {isAr ? "الملخص المهني" : "Professional Summary"}
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600">
              {isAr
                ? "مهندس برمجيات بخبرة 5+ سنوات في بناء أنظمة ويب عالية الأداء في الأردن والخليج، مع سجل في تحسين سرعة التحميل بنسبة 42% وقيادة فرق تطوير Agile."
                : "Software engineer with 5+ years building scalable web platforms across Jordan & the Gulf, improving Core Web Vitals by 42% and leading cross-functional Agile teams."}
            </p>
          </div>

          {/* Experience Section */}
          <div className="mt-3.5 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#090D16]">
                {isAr ? "الخبرات العملية" : "Work Experience"}
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                {isAr ? "محسّن بالـ AI" : "AI Enhanced"}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-900">
                <span>
                  {isAr ? "مهندس برمجيات أول — FinTech Jo" : "Lead Engineer — FinTech Jo"}
                </span>
                <span dir="ltr" className="text-[10px] font-medium text-slate-400">
                  2023 – {isAr ? "الآن" : "Present"}
                </span>
              </div>
              <ul className="space-y-1 ps-4 list-disc text-[10.5px] leading-snug text-slate-600">
                <li>
                  {isAr
                    ? "تطوير بوابة دفع CliQ لمعالجة +120 ألف معاملة شهرياً بدقة 99.98%."
                    : "Architected high-throughput payment flows serving 120K+ monthly transactions at 99.98% uptime."}
                </li>
                <li>
                  {isAr
                    ? "خفض زمن استجابة الـ API بنسبة 38% عبر تحسين استعلامات PostgreSQL."
                    : "Reduced API latency by 38% via PostgreSQL indexing and edge caching."}
                </li>
              </ul>
            </div>
          </div>

          {/* Skills Chips */}
          <div className="mt-3.5 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {["TypeScript", "Next.js", "PostgreSQL", "ATS Ready", "RTL/LTR"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                  >
                    {chip}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* Floating 3D Badge 1: ATS Score 98% */}
        <div
          style={{ transform: "translateZ(56px)" }}
          className="absolute -top-4 -end-3 sm:-end-6 rounded-2xl border border-white/20 bg-[#0F1629]/90 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-medium text-slate-300">
                {isAr ? "توافق أنظمة ATS" : "ATS Score"}
              </p>
              <p className="text-sm font-extrabold tracking-tight text-emerald-400">
                98%
              </p>
            </div>
          </div>
        </div>

        {/* Floating 3D Badge 2: AI Keyword Match */}
        <div
          style={{ transform: "translateZ(68px)" }}
          className="absolute top-1/2 -start-3 sm:-start-8 -translate-y-1/2 rounded-2xl border border-white/20 bg-[#0F1629]/90 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/25 text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold leading-tight text-white">
                {isAr ? "مطابقة الكلمات المفتاحية" : "Keyword Match"}
              </p>
              <p className="text-[11px] font-extrabold text-emerald-400">
                +42% · Gemini AI
              </p>
            </div>
          </div>
        </div>

        {/* Floating 3D Badge 3: Instant PDF Export */}
        <div
          style={{ transform: "translateZ(48px)" }}
          className="absolute -bottom-4 -end-2 sm:-end-5 rounded-2xl border border-white/20 bg-[#0F1629]/90 px-3.5 py-2 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-2">
            <FileDown className="h-4 w-4 text-sky-400" />
            <span className="text-xs font-bold">
              {isAr ? "تصدير PDF فوري" : "Instant PDF Export"}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
