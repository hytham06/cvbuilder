import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import { BillingPageClient } from "@/components/workspace/BillingPageClient";
import type { PaymentRow, ProfileRow } from "@/types/database";

export default async function BillingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const [{ data: profileData }, { data: paymentsData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const profile = (profileData ?? null) as ProfileRow | null;
  const payments = (paymentsData ?? []) as PaymentRow[];
  const isPro = hasActiveProSubscription(profile);

  return (
    <BillingPageClient
      profile={profile}
      isPro={isPro}
      initialPayments={payments}
    />
  );
}
