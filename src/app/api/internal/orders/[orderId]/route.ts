import { NextResponse } from "next/server";
import { getOrder } from "@/lib/order/order-store";
import { assertInternalDebugAuth } from "@/lib/internal/debug-auth";
import {
  canFulfillProduct,
  summarizeResolvedTemplateLinksForOrder,
} from "@/lib/fulfillment/delivery-assurance";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const auth = assertInternalDebugAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  }

  const { orderId } = await context.params;
  const order = await getOrder(orderId);
  if (!order) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const deliveryReadiness = canFulfillProduct(order.productId);
  const templateSummary = summarizeResolvedTemplateLinksForOrder(order);

  return NextResponse.json({
    operational: {
      paymentStatus: order.paymentStatus,
      fulfillmentStatus: order.fulfillmentStatus,
      emailSentAt: order.emailSentAt,
      lastError: order.lastError,
      providerRef: order.providerRef,
      deliveryReady: deliveryReadiness.ok,
      deliveryIssue: deliveryReadiness.ok ? null : deliveryReadiness.reason,
      templateSummary,
    },
    orderId: order.orderId,
    productId: order.productId,
    customerEmail: order.customerEmail,
    amountIls: order.amountIls,
    currency: order.currency,
    provider: order.provider,
    providerRef: order.providerRef,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
    emailSentAt: order.emailSentAt,
    lastError: order.lastError,
  });
}
