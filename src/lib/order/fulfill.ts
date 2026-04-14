import "server-only";
import type { CheckoutClaimPayload } from "@/lib/order/types";
import { unsealFulfillmentCookie } from "@/lib/order/fulfillment-seal";
import {
  ensureOrderForFulfillment,
  fulfillPaidOrder,
  markOrderPaid,
} from "@/lib/order/lifecycle";
import type { PaymentProvider } from "@/lib/order/types";
import type { ProductId } from "@/config/products";
import { getProductById, isValidProductId } from "@/config/products";

export type FulfillmentEmailStatus =
  | { kind: "sent" }
  | { kind: "already_sent" }
  | {
      kind: "skipped";
      reason: "no_access" | "bad_cookie" | "invalid_claim";
    }
  | { kind: "failed"; detail?: string }
  | { kind: "not_configured" }
  | { kind: "invalid_delivery"; detail?: string };

export async function runPostPurchaseEmail(input: {
  accessGranted: boolean;
  payload: CheckoutClaimPayload;
  fulfillmentCookieValue: string | undefined;
}): Promise<FulfillmentEmailStatus> {
  if (!input.accessGranted) {
    return { kind: "skipped", reason: "no_access" };
  }

  const unseal = unsealFulfillmentCookie(input.fulfillmentCookieValue);
  if (!unseal.ok) {
    console.warn("[fulfill] missing or invalid fulfillment cookie", {
      orderId: input.payload.orderId,
    });
    return { kind: "skipped", reason: "bad_cookie" };
  }
  if (
    unseal.payload.orderId !== input.payload.orderId ||
    unseal.payload.productId !== input.payload.productId
  ) {
    console.warn("[fulfill] fulfillment cookie mismatch", {
      orderId: input.payload.orderId,
    });
    return { kind: "skipped", reason: "bad_cookie" };
  }

  if (!isValidProductId(unseal.payload.productId)) {
    return { kind: "skipped", reason: "invalid_claim" };
  }

  const product = getProductById(unseal.payload.productId);
  if (!product || product.priceIls !== input.payload.amountIls) {
    console.warn("[fulfill] claim amount or product invalid", {
      orderId: input.payload.orderId,
    });
    return { kind: "skipped", reason: "invalid_claim" };
  }

  if (input.payload.demo === true) {
    const demoOk =
      process.env.NODE_ENV === "development" &&
      process.env.CHECKOUT_DEMO_MODE === "1";
    if (!demoOk) {
      return { kind: "skipped", reason: "invalid_claim" };
    }
  }

  const provider: PaymentProvider = input.payload.demo === true ? "demo" : "tranzila";

  const ensured = await ensureOrderForFulfillment({
    claim: input.payload,
    customerEmail: unseal.payload.email,
    productId: unseal.payload.productId as ProductId,
    provider,
  });
  if (!ensured) {
    return { kind: "skipped", reason: "invalid_claim" };
  }

  await markOrderPaid(input.payload.orderId);

  const result = await fulfillPaidOrder(input.payload.orderId);

  switch (result.status) {
    case "fulfilled":
      return { kind: "sent" };
    case "already_fulfilled":
    case "duplicate_attempt":
      return { kind: "already_sent" };
    case "not_configured":
      return { kind: "not_configured" };
    case "email_failed":
      return { kind: "failed", detail: result.detail };
    case "invalid_delivery":
      return { kind: "invalid_delivery", detail: result.reason };
    case "not_paid":
      return { kind: "failed", detail: "not_paid" };
    case "missing_order":
      return { kind: "failed", detail: "missing_order" };
  }
}
