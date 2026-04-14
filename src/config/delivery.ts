import "server-only";
import { getProductById, type ProductId } from "@/config/products";
import { resolveTemplateHref } from "@/config/template-urls";

export type DeliveryTemplateLink = {
  id: string;
  label: string;
  href: string;
};

/**
 * Typed mapping from catalog product id → template links for fulfillment (email + success page).
 * href is resolved from env (DELIVERY_URL_<LINK_ID>); returns null if any link is unconfigured.
 */
export function getDeliveryLinksForProduct(
  productId: ProductId,
): DeliveryTemplateLink[] | null {
  const product = getProductById(productId);
  if (!product) return null;
  const out: DeliveryTemplateLink[] = [];
  for (const t of product.templateLinks) {
    const href = resolveTemplateHref(t.id);
    if (!href) {
      console.error(
        "[delivery] missing or invalid URL for template link id",
        t.id,
      );
      return null;
    }
    out.push({ id: t.id, label: t.label, href });
  }
  return out;
}
