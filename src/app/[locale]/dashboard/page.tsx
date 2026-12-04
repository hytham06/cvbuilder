import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import { AppNavbar } from "@/components/AppNavbar";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import type { ProfileRow, ResumeRow } from "@/types/database";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const [{ data: profileData }, { data: resumesData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("resumes")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  const profile = (profileData ?? null) as ProfileRow | null;
  const resumes = (resumesData ?? []) as ResumeRow[];
  const isPro = hasActiveProSubscription(profile);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar profile={profile} isPro={isPro} />
      <main className="flex-1">
        <DashboardClient initialResumes={resumes} />
      </main>
    </div>
  );
}
