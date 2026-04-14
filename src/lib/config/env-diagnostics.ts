import "server-only";
import { products, type ProductId } from "@/config/products";
import { getServerSiteUrl } from "@/lib/env/site-url";
import { getTranzilaEnv, getTranzilaVerificationMode } from "@/lib/tranzila/config";
import { templateLinkIdToEnvName, resolveTemplateHref } from "@/config/template-urls";
import { isSupportEmailConfigured } from "@/config/support";
import {
  auditCatalogDelivery,
  canFulfillProduct,
} from "@/lib/fulfillment/delivery-assurance";

function orderSigningOk(): boolean {
  const s = process.env.ORDER_SIGNING_SECRET;
  return Boolean(s && s.length >= 32);
}

function uniqueTemplateLinkIds(): string[] {
  const ids = new Set<string>();
  for (const p of products) {
    for (const t of p.templateLinks) {
      ids.add(t.id);
    }
  }
  return [...ids].sort();
}

function siteUrlDiagnostics() {
  const rawSite =
    process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  const source = process.env.SITE_URL?.trim()
    ? "SITE_URL"
    : process.env.NEXT_PUBLIC_SITE_URL?.trim()
      ? "NEXT_PUBLIC_SITE_URL"
      : "none";
  const parsed = getServerSiteUrl();
  return {
    source,
    configured: Boolean(rawSite),
    valid: parsed.ok,
    error: parsed.ok ? undefined : parsed.error,
    httpsCompliantInProduction:
      !process.env.NODE_ENV ||
      process.env.NODE_ENV !== "production" ||
      (parsed.ok && parsed.url.protocol === "https:"),
  };
}

function resendDiagnostics() {
  const apiKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const emailFrom = Boolean(process.env.EMAIL_FROM?.trim());
  return {
    apiKeyPresent: apiKey,
    emailFromPresent: emailFrom,
    ready: apiKey && emailFrom,
  };
}

function deliveryLinkDiagnostics() {
  const linkIds = uniqueTemplateLinkIds();
  const placeholderAllowed =
    process.env.NODE_ENV !== "production" &&
    process.env.DELIVERY_ALLOW_PLACEHOLDER_URLS === "1";
  const links: Record<
    string,
    { envVar: string; present: boolean; resolves: boolean }
  > = {};
  for (const id of linkIds) {
    const envVar = templateLinkIdToEnvName(id);
    const raw = process.env[envVar]?.trim();
    const present = Boolean(raw);
    const resolved = resolveTemplateHref(id) !== null;
    links[id] = { envVar, present, resolves: resolved };
  }
  return { linkIds, placeholderAllowed, links };
}

function perProductDelivery() {
  return products.map((p) => {
    const r = canFulfillProduct(p.id as ProductId);
    return {
      productId: p.id,
      kind: p.kind,
      ready: r.ok,
      reason: r.ok ? undefined : r.reason,
    };
  });
}

/**
 * Safe JSON for internal QA / dev (no secret values; booleans and public names only).
 */
export function buildEnvDiagnosticsReport() {
  const site = siteUrlDiagnostics();
  const resend = resendDiagnostics();
  const delivery = deliveryLinkDiagnostics();
  const bundleIssues = auditCatalogDelivery();
  const tz = getTranzilaEnv();
  const upstashUrl = Boolean(process.env.UPSTASH_REDIS_REST_URL?.trim());
  const upstashToken = Boolean(process.env.UPSTASH_REDIS_REST_TOKEN?.trim());

  const blockers: string[] = [];
  if (!site.valid) blockers.push("site_url_invalid_or_missing");
  if (!orderSigningOk()) blockers.push("order_signing_secret_missing_or_short");
  if (!isSupportEmailConfigured()) blockers.push("support_email_missing");
  if (!resend.ready) blockers.push("resend_not_configured");
  if (bundleIssues.length > 0) blockers.push("catalog_delivery_issues");
  for (const id of delivery.linkIds) {
    const row = delivery.links[id];
    if (!row?.resolves) blockers.push(`delivery_url_missing:${id}`);
  }
  if (process.env.NODE_ENV === "production" && !site.httpsCompliantInProduction) {
    blockers.push("site_url_must_be_https_in_production");
  }

  const deliveryUrlsOk = delivery.linkIds.every(
    (id) => delivery.links[id]?.resolves,
  );
  const templatesAndEmailReady =
    bundleIssues.length === 0 && deliveryUrlsOk && resend.ready;

  return {
    generatedAt: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV ?? "unknown",
    summary: {
      productionLaunchBlockers: [...new Set(blockers)],
      /** Sheet URLs + catalog + Resend — purchase email + success links. */
      templatesAndEmailReady,
      /** Bundle structure + resolved URLs only (no Resend). */
      bundleReady: bundleIssues.length === 0 && deliveryUrlsOk,
      /** Tranzila handshake prerequisites (real payment redirect). */
      tranzilaCheckoutReady: site.valid && orderSigningOk() && tz.ok,
    },
    checkout: {
      siteUrlOk: site.valid,
      orderSigningOk: orderSigningOk(),
      tranzilaEnvOk: tz.ok,
    },
    siteUrl: site,
    orderSigning: { secretConfigured: orderSigningOk() },
    supportEmail: { configured: isSupportEmailConfigured() },
    resend,
    delivery: {
      ...delivery,
      perProduct: perProductDelivery(),
      bundleIssues,
    },
    tranzila: {
      envConfigured: tz.ok,
      verificationMode: getTranzilaVerificationMode(),
      error: tz.ok ? undefined : tz.error,
    },
    orderStore: {
      upstashConfigured: upstashUrl && upstashToken,
      durableMultiInstance: upstashUrl && upstashToken,
    },
    internalOps: {
      debugSecretConfigured: Boolean(
        process.env.INTERNAL_ORDER_DEBUG_SECRET?.trim(),
      ),
    },
  };
}
