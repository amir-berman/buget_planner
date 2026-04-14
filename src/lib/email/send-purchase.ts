import "server-only";
import { getSupportEmail, isSupportEmailConfigured } from "@/config/support";
import { getProductById } from "@/config/products";
import type { ProductId } from "@/config/products";
import { canFulfillProduct } from "@/lib/fulfillment/delivery-assurance";
import { buildPurchaseEmailContent } from "./purchase-html";
import { sendEmailViaResend } from "./resend-provider";
import { logServerAnalytics } from "@/lib/analytics/server";

export type SendPurchaseEmailInput = {
  customerEmail: string;
  productId: ProductId;
  orderRef: string;
};

export type SendPurchaseEmailResult =
  | { outcome: "sent" }
  | { outcome: "invalid_delivery"; reason: string }
  | { outcome: "not_configured" }
  | { outcome: "failed"; detail?: string }
  | { outcome: "unknown_product" };

export async function sendPurchaseEmail(
  input: SendPurchaseEmailInput,
): Promise<SendPurchaseEmailResult> {
  const product = getProductById(input.productId);
  if (!product) {
    console.warn("[email] unknown product", {
      orderId: input.orderRef,
      productId: input.productId,
    });
    return { outcome: "unknown_product" };
  }

  const readiness = canFulfillProduct(input.productId);
  if (!readiness.ok) {
    console.warn("[email] invalid delivery readiness", {
      orderId: input.orderRef,
      productId: input.productId,
      reason: readiness.reason,
    });
    return { outcome: "invalid_delivery", reason: readiness.reason };
  }

  if (process.env.NODE_ENV === "production" && !isSupportEmailConfigured()) {
    console.warn("[email] SUPPORT_EMAIL unset — template uses placeholder", {
      orderId: input.orderRef,
    });
  }

  const { subject, html, text } = buildPurchaseEmailContent({
    productName: product.name,
    orderRef: input.orderRef,
    templateLinks: readiness.links,
    supportEmail: getSupportEmail(),
  });

  const send = await sendEmailViaResend({
    to: input.customerEmail.trim().toLowerCase(),
    subject,
    html,
    text,
    meta: { orderId: input.orderRef, step: "purchase_receipt" },
  });

  if (!send.ok) {
    if (send.error === "missing_resend_config") {
      await logServerAnalytics("email_send_skipped", {
        reason: "not_configured",
        order_id: input.orderRef,
      });
      console.warn("[email] resend not configured", { orderId: input.orderRef });
      return { outcome: "not_configured" };
    }
    await logServerAnalytics("email_send_failed", {
      order_id: input.orderRef,
      detail: send.error,
    });
    console.error("[email] send failed", {
      orderId: input.orderRef,
      detail: send.error,
    });
    return { outcome: "failed", detail: send.error };
  }

  await logServerAnalytics("email_sent", {
    order_id: input.orderRef,
    product_id: input.productId,
  });
  console.info("[email] purchase receipt sent", {
    orderId: input.orderRef,
    productId: input.productId,
  });
  return { outcome: "sent" };
}
