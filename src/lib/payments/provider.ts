import type {
  PaymentPlan,
  PaymentProviderId,
  PaymentRow,
} from "@/types/database";

export interface PaymentPlanDefinition {
  id: PaymentPlan;
  amountJod: number;
  creditsGranted: number;
  proDaysGranted: number;
}

export const PAYMENT_PLANS: Record<PaymentPlan, PaymentPlanDefinition> = {
  single_pass: {
    id: "single_pass",
    amountJod: 2,
    creditsGranted: 1,
    proDaysGranted: 0,
  },
  monthly_pro: {
    id: "monthly_pro",
    amountJod: 5,
    creditsGranted: 0,
    proDaysGranted: 30,
  },
};

export interface CreateCheckoutInput {
  userId: string;
  plan: PaymentPlan;
  cliqReference?: string;
  senderName?: string;
  receiptPath?: string | null;
}

export interface CheckoutResult {
  payment: PaymentRow;
  mode: "manual_transfer" | "redirect";
  redirectUrl?: string;
  instructions?: {
    cliqAlias: string;
    bankName: string;
    amountJod: number;
  };
}

export interface WebhookVerificationResult {
  handled: boolean;
  paymentId?: string;
  status?: "approved" | "rejected";
}

export interface PaymentProvider {
  readonly id: PaymentProviderId;
  createCheckout(input: CreateCheckoutInput): Promise<CheckoutResult>;
  verifyWebhook?(
    payload: unknown,
    headers: Headers
  ): Promise<WebhookVerificationResult>;
}
