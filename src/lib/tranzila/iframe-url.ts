import "server-only";
import type { TranzilaEnv } from "./config";

export function buildIframePaymentUrl(
  config: TranzilaEnv,
  input: {
    sumFormatted: string;
    orderId: string;
    thtk: string;
    okPageUrl: string;
    failPageUrl: string;
  },
): string {
  const path = `https://${config.directHost}/${encodeURIComponent(config.supplier)}/iframe.php`;
  const q = new URLSearchParams({
    sum: input.sumFormatted,
    orderId: input.orderId,
    supplier: config.supplier,
    currency: config.currency,
    cred_type: config.credType,
    lang: config.lang,
    maxpay: config.maxpay,
    thtk: input.thtk,
    tranmode: config.tranmode,
    ok_page: input.okPageUrl,
    fail_page: input.failPageUrl,
  });
  return `${path}?${q.toString()}`;
}
