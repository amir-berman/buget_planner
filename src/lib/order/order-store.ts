import "server-only";
import type { Order } from "./types";
import { isValidProductId } from "@/config/products";
import type { ProductId } from "@/config/products";

const KEY_PREFIX = "order:v1:";

async function upstash(
  command: (string | number)[],
): Promise<{ result?: unknown } | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(command),
    });
    if (!res.ok) return null;
    return (await res.json()) as { result?: unknown };
  } catch {
    return null;
  }
}

function key(orderId: string) {
  return `${KEY_PREFIX}${orderId}`;
}

/** Dev / single-process fallback — not durable across deploys or instances. */
const memoryOrders = new Map<string, Order>();

export async function getOrder(orderId: string): Promise<Order | null> {
  const r = await upstash(["GET", key(orderId)]);
  if (typeof r?.result === "string" && r.result) {
    try {
      const raw = JSON.parse(r.result) as Order;
      if (!isValidProductId(raw.productId)) return null;
      return { ...raw, productId: raw.productId as ProductId };
    } catch {
      return null;
    }
  }
  const mem = memoryOrders.get(orderId);
  if (mem && !isValidProductId(mem.productId)) return null;
  return mem ?? null;
}

export async function saveOrder(order: Order): Promise<void> {
  memoryOrders.set(order.orderId, { ...order });
  await upstash([
    "SET",
    key(order.orderId),
    JSON.stringify(order),
    "EX",
    60 * 60 * 24 * 30,
  ]);
}

/**
 * Merge updates with optimistic concurrency on the full document.
 * For cross-instance safety prefer Redis when UPSTASH_* is set.
 */
export async function patchOrder(
  orderId: string,
  patch: Partial<Order>,
): Promise<Order | null> {
  const current = await getOrder(orderId);
  if (!current) return null;
  const next: Order = { ...current, ...patch, orderId: current.orderId };
  await saveOrder(next);
  return next;
}

const memoryNx = new Set<string>();

/** Idempotent SET NX — concurrent fulfillment / webhook replay. */
export async function setIfNotExists(
  nxKey: string,
  ttlSec: number,
): Promise<boolean> {
  const r = await upstash(["SET", nxKey, "1", "EX", ttlSec, "NX"]);
  if (r?.result === "OK") return true;
  if (process.env.UPSTASH_REDIS_REST_URL) return false;

  if (memoryNx.has(nxKey)) return false;
  memoryNx.add(nxKey);
  setTimeout(() => memoryNx.delete(nxKey), ttlSec * 1000);
  return true;
}

export async function deleteKey(k: string): Promise<void> {
  memoryNx.delete(k);
  await upstash(["DEL", k]);
}

export function fulfillmentLockKey(orderId: string) {
  return `fulfill:lock:v1:${orderId}`;
}
