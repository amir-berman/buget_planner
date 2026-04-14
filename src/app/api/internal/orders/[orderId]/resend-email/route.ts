import { NextResponse } from "next/server";
import { assertInternalDebugAuth } from "@/lib/internal/debug-auth";
import { resendPurchaseEmailForOrder } from "@/lib/order/lifecycle";

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const auth = assertInternalDebugAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  }

  void req;
  const { orderId } = await context.params;
  const res = await resendPurchaseEmailForOrder(orderId);

  if (!res.ok) {
    const status =
      res.reason === "not_found"
        ? 404
        : res.reason === "not_paid"
          ? 409
          : 422;
    return NextResponse.json(
      { ok: false, reason: res.reason, detail: res.detail },
      { status },
    );
  }

  return NextResponse.json({ ok: true, fulfillment: res.result });
}
