"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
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
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spring = { stiffness: 220, damping: 24, mass: 0.5 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), spring);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), spring);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setSpotlight((prev) => ({ ...prev, active: false }));
  }

  const isDark = variant === "obsidian";

  return (
    <div className="perspective-1200 h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ y: -3 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={cn(
          "relative h-full overflow-hidden rounded-3xl p-6 sm:p-7 transition-shadow duration-300",
          isDark
            ? "border border-white/15 bg-[#090D16] text-white shadow-[0_24px_60px_-15px_rgba(9,13,22,0.45)]"
            : "border border-slate-900/[0.08] bg-white text-[#090D16] shadow-[0_1px_2px_rgba(9,13,22,0.04),0_12px_32px_-16px_rgba(9,13,22,0.08)] hover:shadow-[0_20px_48px_-16px_rgba(9,13,22,0.14)]",
          className
        )}
      >
        {/* Cursor-tracking spotlight glow */}
        <div
          aria-hidden="true"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: isDark
              ? `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, rgba(16, 185, 129, 0.16), transparent 60%)`
              : `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, rgba(16, 185, 129, 0.11), transparent 60%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        <div className="relative z-10 h-full flex flex-col">{children}</div>
      </motion.div>
    </div>
  );
}
