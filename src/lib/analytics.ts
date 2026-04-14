/**
 * Client-safe analytics helpers. Secrets stay on the server (/api/analytics, logServerAnalytics).
 */

export function initAnalytics(): void {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (!measurementId) return;
}

function postEvent(event: string, params?: Record<string, string | undefined>) {
  if (typeof window === "undefined") return;
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, ...params }),
  }).catch(() => {});
}

export function trackBeginCheckout(productId: string) {
  postEvent("begin_checkout", { product_id: productId });
}

export function trackPurchaseSuccess(orderId: string, productId: string) {
  postEvent("purchase_success", {
    order_id: orderId,
    product_id: productId,
  });
}

/** @deprecated use trackBeginCheckout */
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  void name;
  void params;
}
