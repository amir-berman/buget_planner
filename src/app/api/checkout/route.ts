import { NextResponse } from "next/server";
import { initiateTranzilaCheckout } from "@/lib/tranzila/initiate-checkout";
import {
  sealFulfillmentCookie,
  fulfillmentCookieHeader,
} from "@/lib/order/fulfillment-seal";
import { createOrderDraft } from "@/lib/order/lifecycle";
import type { ProductId } from "@/config/products";
import { getProductById, isValidProductId } from "@/config/products";

type Body = {
  productId?: string;
  refundAcknowledged?: boolean;
  customerEmail?: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json(
      { message: "בקשה לא תקינה." },
      { status: 400 },
    );
  }

  const result = await initiateTranzilaCheckout({
    productId: body.productId ?? "",
    refundAcknowledged: Boolean(body.refundAcknowledged),
    customerEmail: body.customerEmail ?? "",
  });

  if (!result.ok) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status ?? 400 },
    );
  }

  const pid = body.productId ?? "";
  if (isValidProductId(pid)) {
    const product = getProductById(pid);
    if (product) {
      await createOrderDraft({
        orderId: result.orderId,
        productId: pid as ProductId,
        customerEmail: result.customerEmail,
        amountIls: product.priceIls,
        provider: "tranzila",
      });
    }
  }

  const sealed = sealFulfillmentCookie({
    orderId: result.orderId,
    email: result.customerEmail,
    productId: body.productId ?? "",
  });

  const headers = new Headers();
  if (sealed.ok) {
    headers.append("Set-Cookie", fulfillmentCookieHeader(sealed.token));
  }

  return NextResponse.json(
    {
      redirectUrl: result.redirectUrl,
      orderId: result.orderId,
    },
    { headers },
  );
}
