import "server-only";
import type { ProductId } from "@/config/products";
import { getProductById, isValidProductId, products } from "@/config/products";
import { getDeliveryLinksForProduct } from "@/config/delivery";

export type DeliveryValidation =
  | { ok: true }
  | { ok: false; reason: string };

const BUNDLE_MIN_LINKS = 2;

/**
 * Validates catalog product id and that template links exist (bundle: ≥2 links, unique ids).
 */
export function validateProductDelivery(productId: string): DeliveryValidation {
  if (!isValidProductId(productId)) {
    return { ok: false, reason: "unknown_product_id" };
  }
  const pid = productId as ProductId;
  const product = getProductById(pid);
  if (!product) return { ok: false, reason: "product_not_in_catalog" };

  const links = getDeliveryLinksForProduct(pid);
  if (!links?.length) {
    return { ok: false, reason: "no_template_links" };
  }

  if (product.kind === "bundle") {
    if (links.length < BUNDLE_MIN_LINKS) {
      return { ok: false, reason: "bundle_requires_multiple_templates" };
    }
    const ids = new Set(links.map((l) => l.id));
    if (ids.size !== links.length) {
      return { ok: false, reason: "bundle_duplicate_link_ids" };
    }
  }

  for (const l of links) {
    if (!l.label?.trim()) {
      return { ok: false, reason: "invalid_link_entry" };
    }
    try {
      const u = new URL(l.href);
      if (u.protocol !== "https:") {
        return { ok: false, reason: "invalid_link_entry" };
      }
    } catch {
      return { ok: false, reason: "invalid_link_entry" };
    }
  }

  return { ok: true };
}

/**
 * Bundle must include a template link for every individual product in the catalog (by link id).
 */
export function validateBundleInclusion(productId: ProductId): DeliveryValidation {
  const base = validateProductDelivery(productId);
  if (!base.ok) return base;

  const product = getProductById(productId);
  if (!product || product.kind !== "bundle") return { ok: true };

  const linkIds = new Set(product.templateLinks.map((t) => t.id));
  const required = products
    .filter((p) => p.kind === "individual")
    .map((p) => p.id);
  for (const r of required) {
    if (!linkIds.has(r)) {
      return {
        ok: false,
        reason: `bundle_missing_included_product:${r}`,
      };
    }
  }
  return { ok: true };
}
