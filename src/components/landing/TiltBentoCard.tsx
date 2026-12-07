"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TiltBentoCardProps {
  children: ReactNode;
  className?: string;
  variant?: "light" | "obsidian";
}

export function TiltBentoCard({
  children,
  className,
  variant = "light",
}: TiltBentoCardProps) {
  const isDark = variant === "obsidian";

  return (
    <div
      className={cn(
        "group relative h-full overflow-hidden rounded-3xl p-6 sm:p-7 transition-transform duration-200 will-change-transform hover:-translate-y-1",
        isDark
          ? "border border-white/15 bg-[#0B1120] text-white shadow-[0_24px_60px_-15px_rgba(11,17,32,0.45)]"
          : "border border-[#E2E8F0] bg-white text-[#0B1120] shadow-[0_1px_2px_rgba(11,17,32,0.04),0_12px_32px_-16px_rgba(11,17,32,0.08)] hover:border-slate-300 hover:shadow-[0_20px_48px_-16px_rgba(11,17,32,0.14)]",
        className
      )}
    >
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}
