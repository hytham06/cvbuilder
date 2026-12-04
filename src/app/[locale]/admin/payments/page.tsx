import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasActiveProSubscription } from "@/lib/supabase/profile";
import { AppNavbar } from "@/components/AppNavbar";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";
import type { AdminPaymentView } from "@/app/api/admin/payments/route";
import type { PaymentRow, ProfileRow } from "@/types/database";

export default async function AdminPaymentsPage({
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

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const profile = (profileData ?? null) as ProfileRow | null;
  if (profile?.role !== "admin") {
    redirect({ href: "/dashboard", locale });
    return null;
  }

  const { data: paymentsData } = await supabase
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const payments = (paymentsData ?? []) as PaymentRow[];
  const userIds = Array.from(new Set(payments.map((p) => p.user_id)));

  const profileMap = new Map<
    string,
    { email: string | null; full_name: string | null }
  >();
  if (userIds.length > 0) {
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);

    for (const p of profilesData ?? []) {
      profileMap.set(p.id, { email: p.email, full_name: p.full_name });
    }
  }

  let adminClient: ReturnType<typeof createAdminClient> | null = null;
  try {
    adminClient = createAdminClient();
  } catch {
    adminClient = null;
  }

  const enrichedPayments: AdminPaymentView[] = await Promise.all(
    payments.map(async (payment) => {
      const userInfo = profileMap.get(payment.user_id);
      let receiptUrl: string | null = null;

      if (payment.receipt_path && adminClient) {
        const { data: signed } = await adminClient.storage
          .from("payment-receipts")
          .createSignedUrl(payment.receipt_path, 300);
        receiptUrl = signed?.signedUrl ?? null;
      }

      return {
        ...payment,
        user_email: userInfo?.email ?? null,
        user_full_name: userInfo?.full_name ?? null,
        receipt_url: receiptUrl,
      };
    })
  );

  const isPro = hasActiveProSubscription(profile);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar profile={profile} isPro={isPro} />
      <main className="flex-1">
        <AdminPaymentsClient initialPayments={enrichedPayments} />
      </main>
    </div>
  );
}
