import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import {
  PAYMENT_PLANS,
  type CheckoutResult,
  type CreateCheckoutInput,
  type PaymentProvider,
} from "@/lib/payments/provider";

export class ManualCliQProvider implements PaymentProvider {
  readonly id = "manual_cliq" as const;

  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async createCheckout(input: CreateCheckoutInput): Promise<CheckoutResult> {
    const planConfig = PAYMENT_PLANS[input.plan];
    if (!planConfig) {
      throw new Error("Unsupported payment plan");
    }

    const senderName = input.senderName?.trim() ?? "";
    const cliqReference = input.cliqReference?.trim() ?? "";
    const receiptPath = input.receiptPath?.trim() || null;

    if (senderName.length < 2) {
      throw new Error("Sender name is required");
    }

    if (!cliqReference && !receiptPath) {
      throw new Error("Provide either a CliQ reference number or a receipt screenshot");
    }

    const { data, error } = await this.supabase
      .from("payments")
      .insert({
        user_id: input.userId,
        plan: input.plan,
        amount_jod: planConfig.amountJod,
        provider: this.id,
        status: "pending",
        cliq_reference: cliqReference ? cliqReference.slice(0, 100) : null,
        sender_name: senderName.slice(0, 120),
        receipt_path: receiptPath,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Failed to create payment request");
    }

    return {
      payment: data,
      mode: "manual_transfer",
      instructions: {
        cliqAlias: process.env.NEXT_PUBLIC_CLIQ_ALIAS || "HYTHAM079",
        bankName:
          process.env.NEXT_PUBLIC_CLIQ_BANK_NAME || "Orange Money Wallet",
        amountJod: planConfig.amountJod,
      },
    };
  }
}
