import "server-only";
import type { CheckoutClaimPayload, Order, PaymentProvider } from "./types";
import {
  deleteKey,
  fulfillmentLockKey,
  getOrder,
  patchOrder,
  saveOrder,
  setIfNotExists,
} from "./order-store";
import { sendPurchaseEmail } from "@/lib/email/send-purchase";
import type { ProductId } from "@/config/products";
import { getProductById, isValidProductId } from "@/config/products";
import { canFulfillProduct } from "@/lib/fulfillment/delivery-assurance";

export async function createOrderDraft(input: {
  orderId: string;
  productId: ProductId;
  customerEmail: string;
  amountIls: number;
  provider: PaymentProvider;
}): Promise<void> {
  const existing = await getOrder(input.orderId);
  if (existing) return;

  const order: Order = {
    orderId: input.orderId,
    productId: input.productId,
    customerEmail: input.customerEmail.trim().toLowerCase(),
    amountIls: input.amountIls,
    currency: "ILS",
    provider: input.provider,
    providerRef: null,
    paymentStatus: "pending",
    fulfillmentStatus: "pending",
    createdAt: new Date().toISOString(),
    paidAt: null,
    emailSentAt: null,
    lastError: null,
  };
  await saveOrder(order);
}

/**
 * Mark payment as captured — idempotent. Does not send email.
 * Optional providerRef when known (webhook / future verification).
 * TODO(Tranzila): call from verified payment source only after IPN/signature verification is finalized.
 */
export async function markOrderPaid(
  orderId: string,
  opts?: { providerRef?: string | null },
): Promise<Order | null> {
  const o = await getOrder(orderId);
  if (!o) return null;
  if (o.paymentStatus === "paid") {
    if (opts?.providerRef != null && opts.providerRef !== o.providerRef) {
      return patchOrder(orderId, { providerRef: opts.providerRef });
    }
    return o;
  }
  return patchOrder(orderId, {
    paymentStatus: "paid",
    paidAt: new Date().toISOString(),
    providerRef:
      opts?.providerRef !== undefined ? opts.providerRef : o.providerRef,
    lastError: null,
  });
}

/**
 * Rebuild order row if store was cold but claim + cookie are valid (same browser).
 */
export async function ensureOrderForFulfillment(input: {
  claim: CheckoutClaimPayload;
  customerEmail: string;
  productId: ProductId;
  provider: PaymentProvider;
}): Promise<Order | null> {
  if (!isValidProductId(input.claim.productId)) return null;
  if (input.productId !== input.claim.productId) return null;

  const product = getProductById(input.claim.productId);
  if (!product) return null;
  if (product.priceIls !== input.claim.amountIls) {
    console.warn("[order] claim amount does not match catalog", {
      orderId: input.claim.orderId,
      claimAmount: input.claim.amountIls,
      catalogPrice: product.priceIls,
    });
    return null;
  }

  const emailNorm = input.customerEmail.trim().toLowerCase();
  const existing = await getOrder(input.claim.orderId);
  if (existing) {
    if (existing.productId !== input.claim.productId) {
      console.warn("[order] stored product mismatch for order", input.claim.orderId);
      return null;
    }
    if (existing.amountIls !== input.claim.amountIls) {
      console.warn("[order] stored amount mismatch for order", input.claim.orderId);
      return null;
    }
    if (existing.customerEmail !== emailNorm) {
      console.warn("[order] stored email mismatch for order", input.claim.orderId);
      return null;
    }
    return existing;
  }

  const order: Order = {
    orderId: input.claim.orderId,
    productId: input.claim.productId,
    customerEmail: emailNorm,
    amountIls: input.claim.amountIls,
    currency: "ILS",
    provider: input.provider,
    providerRef: null,
    paymentStatus: "pending",
    fulfillmentStatus: "pending",
    createdAt: new Date().toISOString(),
    paidAt: null,
    emailSentAt: null,
    lastError: null,
  };
  await saveOrder(order);
  return order;
}

export type FulfillPaidResult =
  | { status: "fulfilled" }
  | { status: "already_fulfilled" }
  | { status: "duplicate_attempt" }
  | { status: "not_paid" }
  | { status: "missing_order" }
  | { status: "invalid_delivery"; reason: string }
  | { status: "not_configured" }
  | { status: "email_failed"; detail?: string };

/**
 * Idempotent fulfillment: validates delivery, sends email once, updates order state.
 * Safe for repeated success-page loads and webhook retries.
 */
export async function fulfillPaidOrder(orderId: string): Promise<FulfillPaidResult> {
  const order = await getOrder(orderId);
  if (!order) return { status: "missing_order" };
  if (order.paymentStatus !== "paid") return { status: "not_paid" };

  if (order.fulfillmentStatus === "fulfilled" && order.emailSentAt) {
    return { status: "already_fulfilled" };
  }

  const readiness = canFulfillProduct(order.productId);
  if (!readiness.ok) {
    await patchOrder(orderId, {
      fulfillmentStatus: "email_failed",
      lastError: readiness.reason,
    });
    return { status: "invalid_delivery", reason: readiness.reason };
  }

  const lockOk = await setIfNotExists(fulfillmentLockKey(orderId), 120);
  if (!lockOk) {
    const again = await getOrder(orderId);
    if (again?.fulfillmentStatus === "fulfilled" && again.emailSentAt) {
      return { status: "already_fulfilled" };
    }
    return { status: "duplicate_attempt" };
  }

  try {
    const double = await getOrder(orderId);
    if (double?.emailSentAt && double.fulfillmentStatus === "fulfilled") {
      return { status: "already_fulfilled" };
    }

    await patchOrder(orderId, {
      fulfillmentStatus: "fulfillment_in_progress",
      lastError: null,
    });

    const send = await sendPurchaseEmail({
      customerEmail: order.customerEmail,
      productId: order.productId,
      orderRef: orderId,
    });

    if (send.outcome === "sent") {
      await patchOrder(orderId, {
        fulfillmentStatus: "fulfilled",
        emailSentAt: new Date().toISOString(),
        lastError: null,
      });
      return { status: "fulfilled" };
    }

    if (send.outcome === "invalid_delivery") {
      await patchOrder(orderId, {
        fulfillmentStatus: "email_failed",
        lastError: send.reason,
      });
      return { status: "invalid_delivery", reason: send.reason };
    }

    if (send.outcome === "not_configured") {
      await patchOrder(orderId, {
        fulfillmentStatus: "pending",
        lastError: "resend_not_configured",
      });
      return { status: "not_configured" };
    }

    if (send.outcome === "unknown_product") {
      await patchOrder(orderId, {
        fulfillmentStatus: "email_failed",
        lastError: "unknown_product",
      });
      return { status: "email_failed", detail: "unknown_product" };
    }

    await patchOrder(orderId, {
      fulfillmentStatus: "email_failed",
      lastError: send.detail ?? send.outcome,
    });
    return { status: "email_failed", detail: send.detail };
  } finally {
    await deleteKey(fulfillmentLockKey(orderId));
  }
}

/**
 * Internal / dev: reset fulfillment flags and run idempotent send again.
 * Caller must enforce auth (e.g. INTERNAL_ORDER_DEBUG_SECRET).
 */
export async function resendPurchaseEmailForOrder(orderId: string): Promise<
  | { ok: true; result: FulfillPaidResult }
  | { ok: false; reason: "not_found" | "not_paid" | "invalid_delivery"; detail?: string }
> {
  const order = await getOrder(orderId);
  if (!order) return { ok: false, reason: "not_found" };
  if (order.paymentStatus !== "paid") {
    return { ok: false, reason: "not_paid" };
  }
  const pre = canFulfillProduct(order.productId);
  if (!pre.ok) {
    return { ok: false, reason: "invalid_delivery", detail: pre.reason };
  }
  await patchOrder(orderId, {
    emailSentAt: null,
    fulfillmentStatus: "pending",
    lastError: null,
  });
  await deleteKey(fulfillmentLockKey(orderId));
  const result = await fulfillPaidOrder(orderId);
  return { ok: true, result };
}
