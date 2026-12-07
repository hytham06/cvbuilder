import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { Link } from "@/i18n/navigation";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] bg-porcelain-mesh text-[#090D16]">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#090D16] text-white font-extrabold text-xs tracking-tight shadow-sm">
              CV
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#090D16]">
              CVBuilder
            </span>
          </Link>
          <LocaleSwitcher />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-[0_24px_60px_-24px_rgba(9,13,22,0.16)] backdrop-blur-xl sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#090D16]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
          </div>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
