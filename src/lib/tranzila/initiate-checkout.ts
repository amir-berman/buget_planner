import "server-only";
import { getProductById, isValidProductId } from "@/config/products";
import { createCheckoutClaim } from "@/lib/order/signed-claim";
import { getServerSiteUrl } from "@/lib/env/site-url";
import { getTranzilaEnv } from "./config";
import { fetchHandshakeToken } from "./handshake";
import { buildIframePaymentUrl } from "./iframe-url";
import { randomUUID } from "node:crypto";

function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

export type InitiateCheckoutInput = {
  productId: string;
  refundAcknowledged: boolean;
  /** Required for post-purchase email; validated server-side */
  customerEmail: string;
};

export type InitiateCheckoutResult =
  | {
      ok: true;
      redirectUrl: string;
      orderId: string;
      customerEmail: string;
    }
  | { ok: false; error: string; status?: number };

function formatSumShekels(amountIls: number): string {
  return amountIls.toFixed(2);
}

export async function initiateTranzilaCheckout(
  input: InitiateCheckoutInput,
): Promise<InitiateCheckoutResult> {
  if (!input.refundAcknowledged) {
    return {
      ok: false,
      error: "יש לאשר את מדיניות המוצר הדיגיטלי (ללא החזר) לפני התשלום.",
      status: 400,
    };
  }
  if (!isValidEmail(input.customerEmail)) {
    return {
      ok: false,
      error: "נא להזין כתובת מייל תקינה לקבלת הקבצים.",
      status: 400,
    };
  }
  if (!isValidProductId(input.productId)) {
    return { ok: false, error: "מוצר לא תקין.", status: 400 };
  }
  const product = getProductById(input.productId);
  if (!product) {
    return { ok: false, error: "מוצר לא תקין.", status: 400 };
  }

  const site = getServerSiteUrl();
  if (!site.ok) {
    return { ok: false, error: site.error, status: 503 };
  }

  const tz = getTranzilaEnv();
  if (!tz.ok) {
    return { ok: false, error: tz.error, status: 503 };
  }

  const orderId = randomUUID();
  const sumFormatted = formatSumShekels(product.priceIls);

  const claim = createCheckoutClaim({
    orderId,
    productId: product.id,
    amountIls: product.priceIls,
  });
  if (!claim.ok) {
    return { ok: false, error: claim.error, status: 503 };
  }

  const claimQs = new URLSearchParams({ claim: claim.token }).toString();
  const okPageUrl = new URL(`/success?${claimQs}`, site.url).toString();
  const failPageUrl = new URL(`/cancel?${claimQs}`, site.url).toString();

  const hs = await fetchHandshakeToken(tz.config, sumFormatted);
  if (!hs.ok) {
    return { ok: false, error: hs.error, status: 502 };
  }

  const redirectUrl = buildIframePaymentUrl(tz.config, {
    sumFormatted,
    orderId,
    thtk: hs.thtk,
    okPageUrl,
    failPageUrl,
  });

  return {
    ok: true,
    redirectUrl,
    orderId,
    customerEmail: input.customerEmail.trim().toLowerCase(),
  };
}
