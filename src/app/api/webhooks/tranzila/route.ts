import { NextResponse } from "next/server";
import { extractProviderRefFromTranzilaPayload } from "@/lib/tranzila/provider-ref";
import { getOrder, patchOrder } from "@/lib/order/order-store";
import { fulfillPaidOrder } from "@/lib/order/lifecycle";
import { logServerAnalytics } from "@/lib/analytics/server";

/**
 * Tranzila IPN / async notification.
 * TODO(Tranzila): verify IPN payload (signature / documented fields) before trusting status.
 * Does not mark orders as paid until that verification is wired — avoids false positives.
 * When payment was already confirmed via /success, retries idempotent fulfillment (email).
 */
export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      body = (await req.json()) as Record<string, string>;
    } else {
      const t = await req.text();
      body = Object.fromEntries(new URLSearchParams(t));
    }
  } catch (e) {
    console.error("[webhook tranzila] parse error", e);
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const orderId =
    body.orderId ?? body.OrderId ?? body.order_id ?? "";

  if (!orderId) {
    console.warn("[webhook tranzila] missing order id", Object.keys(body));
    return NextResponse.json({ ok: true });
  }

  const order = await getOrder(orderId);
  if (!order) {
    await logServerAnalytics("webhook_tranzila_no_order", { order_id: orderId });
    return NextResponse.json({ ok: true });
  }

  const providerRef = extractProviderRefFromTranzilaPayload(body);
  if (providerRef) {
    await patchOrder(orderId, { providerRef });
  }

  // TODO(Tranzila): after documented verification, call markOrderPaid(orderId, { providerRef }) here.
  if (order.paymentStatus === "paid") {
    const fulfill = await fulfillPaidOrder(orderId);
    if (fulfill.status === "email_failed" || fulfill.status === "invalid_delivery") {
      console.error("[webhook tranzila] fulfill issue", orderId, fulfill);
    }
  }

  return NextResponse.json({ ok: true });
}
