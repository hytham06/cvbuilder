import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ManualCliQProvider } from "@/lib/payments/manual-cliq";
import { checkRateLimit } from "@/lib/rate-limit";
import type { PaymentPlan } from "@/types/database";

const VALID_PLANS: PaymentPlan[] = ["single_pass", "monthly_pro"];

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const burstLimit = checkRateLimit(`checkout:${user.id}`, 5, 10 * 60_000);
    if (!burstLimit.allowed) {
      return NextResponse.json(
        { error: "Too many payment submissions. Please wait before trying again." },
        {
          status: 429,
          headers: { "Retry-After": String(burstLimit.retryAfterSeconds) },
        }
      );
    }

    const { count: pendingCount } = await supabase
      .from("payments")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "pending");

    if ((pendingCount ?? 0) >= 3) {
      return NextResponse.json(
        {
          error:
            "You already have pending payment requests under review. Please wait for approval.",
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      plan?: unknown;
      cliqReference?: unknown;
      senderName?: unknown;
      receiptPath?: unknown;
    };

    if (!VALID_PLANS.includes(body.plan as PaymentPlan)) {
      return NextResponse.json(
        { error: "Invalid payment plan" },
        { status: 400 }
      );
    }

    const senderName =
      typeof body.senderName === "string" ? body.senderName.trim() : "";
    const cliqReference =
      typeof body.cliqReference === "string" ? body.cliqReference.trim() : "";
    const receiptPath =
      typeof body.receiptPath === "string" && body.receiptPath.trim()
        ? body.receiptPath.trim()
        : null;

    if (senderName.length < 2) {
      return NextResponse.json(
        { error: "Sender name is required", code: "SENDER_REQUIRED" },
        { status: 400 }
      );
    }

    if (!cliqReference && !receiptPath) {
      return NextResponse.json(
        {
          error: "Please upload a receipt screenshot or enter a CliQ reference",
          code: "PROOF_REQUIRED",
        },
        { status: 400 }
      );
    }

    const receiptRegex = new RegExp(
      `^${user.id}/receipt-[0-9]+\\.(jpg|jpeg|png|webp|pdf)$`,
      "i"
    );
    if (receiptPath && !receiptRegex.test(receiptPath)) {
      return NextResponse.json(
        { error: "Invalid receipt path" },
        { status: 400 }
      );
    }

    const provider = new ManualCliQProvider(supabase);
    const result = await provider.createCheckout({
      userId: user.id,
      plan: body.plan as PaymentPlan,
      cliqReference: cliqReference || undefined,
      senderName,
      receiptPath,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit payment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
