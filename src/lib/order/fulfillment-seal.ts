import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "checkout_fulfillment";
const TTL_SEC = 60 * 60;

export type SealedFulfillmentPayload = {
  v: 1;
  orderId: string;
  email: string;
  productId: string;
  exp: number;
};

function secret(): string | null {
  const s = process.env.ORDER_SIGNING_SECRET;
  if (!s || s.length < 32) return null;
  return s;
}

function sign(data: string, s: string): string {
  return createHmac("sha256", s).update(`fulfillment:${data}`).digest("base64url");
}

export function sealFulfillmentCookie(
  input: Omit<SealedFulfillmentPayload, "v" | "exp"> & { exp?: number },
): { ok: true; token: string } | { ok: false; error: string } {
  const s = secret();
  if (!s) return { ok: false, error: "missing_secret" };
  const exp = input.exp ?? Math.floor(Date.now() / 1000) + TTL_SEC;
  const payload: SealedFulfillmentPayload = {
    v: 1,
    orderId: input.orderId,
    email: input.email.trim().toLowerCase(),
    productId: input.productId,
    exp,
  };
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = sign(data, s);
  return { ok: true, token: `${data}.${sig}` };
}

export function unsealFulfillmentCookie(
  token: string | undefined | null,
): { ok: true; payload: SealedFulfillmentPayload } | { ok: false } {
  if (!token || typeof token !== "string") return { ok: false };
  const s = secret();
  if (!s) return { ok: false };
  const dot = token.lastIndexOf(".");
  if (dot === -1) return { ok: false };
  const data = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(data, s);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false };
  } catch {
    return { ok: false };
  }
  try {
    const json = Buffer.from(data, "base64url").toString("utf8");
    const payload = JSON.parse(json) as SealedFulfillmentPayload;
    if (payload.v !== 1) return { ok: false };
    if (payload.exp < Math.floor(Date.now() / 1000)) return { ok: false };
    return { ok: true, payload };
  } catch {
    return { ok: false };
  }
}

export function fulfillmentCookieHeader(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${TTL_SEC}${secure}`;
}

export { COOKIE_NAME };
