import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PaymentRow, PaymentStatus } from "@/types/database";

const VALID_STATUSES: PaymentStatus[] = ["pending", "approved", "rejected"];

export interface AdminPaymentView extends PaymentRow {
  user_email: string | null;
  user_full_name: string | null;
  receipt_url: string | null;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");

  let query = supabase
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusParam && VALID_STATUSES.includes(statusParam as PaymentStatus)) {
    query = query.eq("status", statusParam as PaymentStatus);
  }

  const { data: paymentsData, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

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

  const enriched: AdminPaymentView[] = await Promise.all(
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

  return NextResponse.json({ payments: enriched });
}
