import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getProductById, isValidProductId } from "@/config/products";
import type { ProductId } from "@/config/products";
import { createCheckoutClaim } from "@/lib/order/signed-claim";
import { getServerSiteUrl } from "@/lib/env/site-url";
import {
  sealFulfillmentCookie,
  fulfillmentCookieHeader,
} from "@/lib/order/fulfillment-seal";
import { createOrderDraft } from "@/lib/order/lifecycle";

type Body = { productId?: string; customerEmail?: string };

function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

export async function POST(req: Request) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.CHECKOUT_DEMO_MODE !== "1"
  ) {
    return NextResponse.json({ message: "לא זמין." }, { status: 403 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ message: "בקשה לא תקינה." }, { status: 400 });
  }

  const productId = body.productId ?? "";
  if (!isValidProductId(productId)) {
    return NextResponse.json({ message: "מוצר לא תקין." }, { status: 400 });
  }
  const product = getProductById(productId);
  if (!product) {
    return NextResponse.json({ message: "מוצר לא תקין." }, { status: 400 });
  }

  const site = getServerSiteUrl();
  if (!site.ok) {
    return NextResponse.json({ message: site.error }, { status: 503 });
  }

  const orderId = randomUUID();
  const claim = createCheckoutClaim({
    orderId,
    productId: product.id,
    amountIls: product.priceIls,
    demo: true,
  });
  if (!claim.ok) {
    return NextResponse.json({ message: claim.error }, { status: 503 });
  }

  const url = new URL("/success", site.url);
  url.searchParams.set("claim", claim.token);

  const headers = new Headers();
  const emailRaw = body.customerEmail?.trim();
  if (emailRaw && isValidEmail(emailRaw)) {
    const lower = emailRaw.toLowerCase();
    await createOrderDraft({
      orderId,
      productId: product.id as ProductId,
      customerEmail: lower,
      amountIls: product.priceIls,
      provider: "demo",
    });
    const sealed = sealFulfillmentCookie({
      orderId,
      email: lower,
      productId: product.id,
    });
    if (sealed.ok) {
      headers.append("Set-Cookie", fulfillmentCookieHeader(sealed.token));
    }
  }

  return NextResponse.json({ redirectUrl: url.toString() }, { headers });
}
