import type { ProductId } from "@/config/products";

export type PaymentProvider = "tranzila" | "demo";

/**
 * Provider-agnostic payment state. Final Tranzila mapping hooks in later.
 */
export type PaymentStatus = "pending" | "paid" | "failed";

export type FulfillmentStatus =
  | "pending"
  | "fulfillment_in_progress"
  | "fulfilled"
  | "email_failed";

/**
 * Canonical persisted order — single source of truth for fulfillment & admin.
 */
export type Order = {
  orderId: string;
  productId: ProductId;
  customerEmail: string;
  /** Amount in ILS (agrees with catalog at creation time). */
  amountIls: number;
  currency: "ILS";
  provider: PaymentProvider;
  /** Opaque reference from payment provider when known (e.g. transaction id). */
  providerRef: string | null;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  createdAt: string;
  paidAt: string | null;
  emailSentAt: string | null;
  lastError: string | null;
};

export type CheckoutClaimPayload = {
  v: 1;
  orderId: string;
  productId: string;
  amountIls: number;
  /** Unix seconds */
  exp: number;
  /** Only set via gated demo endpoint + signature */
  demo?: true;
};
