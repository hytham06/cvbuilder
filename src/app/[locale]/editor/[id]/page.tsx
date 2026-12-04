import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import { AppNavbar } from "@/components/AppNavbar";
import { ResumeEditorWorkspace } from "@/components/editor/ResumeEditorWorkspace";
import type { ProfileRow, ResumeRow } from "@/types/database";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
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

  const [{ data: profileData }, { data: resumeData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("resumes")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!resumeData) {
    notFound();
  }

  const profile = (profileData ?? null) as ProfileRow | null;
  const resume = resumeData as ResumeRow;
  const isPro = hasActiveProSubscription(profile);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar profile={profile} isPro={isPro} />
      <ResumeEditorWorkspace initialResume={resume} userId={user.id} />
    </div>
  );
}
