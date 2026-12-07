"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  FileDown,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

interface HeroDemoShowcaseProps {
  locale: "ar" | "en";
}

const STEP_DURATIONS_MS = [1700, 1400, 2100, 2400]; // ~7.6s full loop

export function HeroDemoShowcase({ locale }: HeroDemoShowcaseProps) {
  const isAr = locale === "ar";
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);

  // Pause animation loop automatically when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => {
      setStep((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3);
    }, STEP_DURATIONS_MS[step]);

    return () => clearTimeout(timer);
  }, [step, playing, inView]);

  const isEnhanced = step >= 2;
  const isFinal = step === 3;
  const atsScore = isFinal ? 98 : isEnhanced ? 86 : 64;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  const stepLabels = isAr
    ? ["١. نص أولي", "٢. تحسين AI", "٣. صياغة تنفيذية", "٤. ATS 98%"]
    : ["1. Raw Draft", "2. AI Click", "3. Executive Rewrite", "4. ATS 98%"];

  const matchedKeywords = isAr
    ? ["Next.js", "TypeScript", "قيادة تقنية", "تحسين الأداء +38%"]
    : ["Next.js", "TypeScript", "System Architecture", "LCP -38%"];

  return (
    <div
      ref={containerRef}
      dir={isAr ? "rtl" : "ltr"}
      className="relative mx-auto w-full max-w-[540px] select-none"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-blue-500/20 via-emerald-400/15 to-transparent blur-2xl"
      />

      {/* Main Demo Player Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0F172A]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]">
        {/* Top Window Bar + Player Controls */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1120] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ms-2 text-[11px] font-semibold text-slate-400">
              {isAr ? "عرض حي — محرر CVBuilder" : "Live Demo — CVBuilder Studio"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause demo" : "Play demo"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white cursor-pointer"
            >
              {playing ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setPlaying(true);
              }}
              aria-label="Replay demo"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Stage */}
        <div className="relative p-5 space-y-4">
          {/* Top Row: Candidate Mini Header + Animated ATS Gauge */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-white">
                {isAr ? "أحمد الخطيب" : "Ahmad Al-Khateeb"}
              </p>
              <p className="truncate text-xs font-medium text-emerald-400">
                {isAr
                  ? "مهندس برمجيات أول · عمّان، الأردن"
                  : "Senior Software Engineer · Amman, Jordan"}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                  A4 ATS-Ready
                </span>
                <AnimatePresence>
                  {isFinal && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.25 }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300"
                    >
                      <FileDown className="h-3 w-3" />
                      {isAr ? "جاهز لتصدير PDF" : "Ready for PDF Export"}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Live Circular ATS Score Gauge (64% -> 98%) */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke={isEnhanced ? "#10B981" : "#F59E0B"}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animate={{
                    strokeDashoffset: circumference * (1 - atsScore / 100),
                  }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-white leading-none">
                  {atsScore}%
                </span>
                <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  ATS
                </span>
              </div>
            </div>
          </div>

          {/* Bullet Editor Box + AI Enhance Action + Animated Cursor */}
          <div className="relative rounded-2xl border border-white/10 bg-[#0B1120] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isAr ? "نقطة خبرة عملية" : "Experience Bullet"}
              </span>

              <motion.div
                animate={
                  step === 1
                    ? { scale: [1, 0.93, 1.04, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.45 }}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                  step === 1
                    ? "bg-emerald-400 text-[#0B1120] shadow-[0_0_24px_rgba(16,185,129,0.65)]"
                    : isEnhanced
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                      : "bg-blue-600 text-white"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isAr ? "تحسين بالذكاء الاصطناعي" : "AI Enhance"}
                </span>

                {/* Animated Cursor clicking the AI button during step 1 */}
                <AnimatePresence>
                  {step === 1 && (
                    <motion.span
                      initial={{ opacity: 0, x: isAr ? -32 : 32, y: 24 }}
                      animate={{ opacity: 1, x: 0, y: 4 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className="pointer-events-none absolute -bottom-4 end-2 z-20 text-white drop-shadow-md"
                    >
                      <MousePointer2 className="h-5 w-5 fill-white text-[#0B1120]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Animated Bullet Text Transformation */}
            <div className="mt-3 min-h-[76px]">
              <AnimatePresence mode="wait">
                {!isEnhanced ? (
                  <motion.p
                    key="raw"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-100"
                  >
                    {isAr
                      ? "• عملت على تطوير واجهات الموقع وتحسين سرعة الصفحات مع الفريق."
                      : "• Worked on the company website frontend and helped make pages faster with the team."}
                  </motion.p>
                ) : (
                  <motion.p
                    key="enhanced"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-3 text-xs font-semibold leading-relaxed text-emerald-50"
                  >
                    {isAr
                      ? "• قدت إعادة هندسة واجهات Next.js و TypeScript لـ 45 ألف مستخدم نشط، مما خفّض زمن التحميل بنسبة 38% ورفع التحويل 19%."
                      : "• Architected Next.js & TypeScript interfaces for 45K+ active users, cutting LCP load time by 38% and lifting conversion by 19%."}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Matched Keywords Strip */}
          <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
            {matchedKeywords.map((kw, idx) => (
              <motion.span
                key={kw}
                animate={{
                  opacity: isFinal ? 1 : isEnhanced ? 0.65 : 0.25,
                  scale: isFinal ? 1 : 0.96,
                }}
                transition={{ duration: 0.25, delay: isFinal ? idx * 0.08 : 0 }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  isFinal
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                {isFinal && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                <span>{kw}</span>
              </motion.span>
            ))}
          </div>

          {/* Interactive Step Progress Bar */}
          <div className="grid grid-cols-4 gap-2 pt-1">
            {stepLabels.map((label, idx) => {
              const active = step === idx;
              const passed = step > idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setStep(idx as 0 | 1 | 2 | 3);
                  }}
                  className="group text-start cursor-pointer"
                >
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        active
                          ? "w-full bg-emerald-400"
                          : passed
                            ? "w-full bg-emerald-500/50"
                            : "w-0 bg-white/30"
                      }`}
                    />
                  </div>
                  <span
                    className={`mt-1.5 block truncate text-[10px] font-semibold transition ${
                      active
                        ? "text-white"
                        : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
