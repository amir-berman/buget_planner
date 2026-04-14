import "server-only";
import type { ProductId } from "@/config/products";
import { getProductById, products } from "@/config/products";
import { getDeliveryLinksForProduct } from "@/config/delivery";
import type { Order } from "@/lib/order/types";
import { validateBundleInclusion } from "@/lib/validation/delivery";

export type DeliveryReadiness =
  | { ok: true; links: NonNullable<ReturnType<typeof getDeliveryLinksForProduct>> }
  | { ok: false; reason: string };

/**
 * Full gate before email or on-page delivery: structural validation + resolved URLs.
 */
export function canFulfillProduct(productId: ProductId): DeliveryReadiness {
  const structural = validateBundleInclusion(productId);
  if (!structural.ok) {
    return { ok: false, reason: structural.reason };
  }
  const links = getDeliveryLinksForProduct(productId);
  if (!links?.length) {
    return { ok: false, reason: "resolved_links_unavailable" };
  }
  return { ok: true, links };
}

export type ResolvedLinksSummary = {
  productId: ProductId;
  linkCount: number;
  linkIds: string[];
  hrefsConfigured: boolean;
};

export function summarizeResolvedTemplateLinksForOrder(
  order: Pick<Order, "productId">,
): ResolvedLinksSummary | null {
  const product = getProductById(order.productId);
  if (!product) return null;
  const readiness = canFulfillProduct(order.productId);
  const links = getDeliveryLinksForProduct(order.productId);
  return {
    productId: order.productId,
    linkCount: links?.length ?? 0,
    linkIds: product.templateLinks.map((t) => t.id),
    hrefsConfigured: readiness.ok,
  };
}

export type CatalogAuditIssue = { productId: string; message: string };

/** Scan catalog for broken bundle mappings or missing resolved URLs. */
export function auditCatalogDelivery(): CatalogAuditIssue[] {
  const issues: CatalogAuditIssue[] = [];
  for (const p of products) {
    const v = validateBundleInclusion(p.id as ProductId);
    if (!v.ok) {
      issues.push({ productId: p.id, message: v.reason });
      continue;
    }
    const links = getDeliveryLinksForProduct(p.id as ProductId);
    if (!links) {
      issues.push({
        productId: p.id,
        message: "resolved_links_unavailable",
      });
    }
  }
  return issues;
}

/** Alias: bundle structure + empty / missing resolved URLs. */
export function detectBrokenBundleMappings(): CatalogAuditIssue[] {
  return auditCatalogDelivery();
}
