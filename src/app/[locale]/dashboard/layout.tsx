import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import type { ProfileRow } from "@/types/database";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: ReactNode;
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

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile = (profileData ?? null) as ProfileRow | null;
  const isPro = hasActiveProSubscription(profile);

  return (
    <WorkspaceShell
      profile={profile}
      userEmail={user.email ?? null}
      isPro={isPro}
    >
      {children}
    </WorkspaceShell>
  );
}
