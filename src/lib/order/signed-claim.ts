import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { CheckoutClaimPayload } from "./types";

const CLAIM_VERSION = 1 as const;
const CLAIM_TTL_SEC = 60 * 60; // 1 hour from issuance

function getSigningSecret(): string | null {
  const s = process.env.ORDER_SIGNING_SECRET;
  if (!s || s.length < 32) return null;
  return s;
}

function encodePayload(payload: CheckoutClaimPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodePayload(data: string): CheckoutClaimPayload | null {
  try {
    const json = Buffer.from(data, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as CheckoutClaimPayload;
    if (parsed.v !== CLAIM_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createCheckoutClaim(
  input: Omit<CheckoutClaimPayload, "v" | "exp"> & { exp?: number },
): { ok: true; token: string } | { ok: false; error: string } {
  const secret = getSigningSecret();
  if (!secret) {
    return {
      ok: false,
      error: "ORDER_SIGNING_SECRET חסר או קצר מדי (נדרש לפחות 32 תווים).",
    };
  }
  const exp =
    input.exp ?? Math.floor(Date.now() / 1000) + CLAIM_TTL_SEC;
  const payload: CheckoutClaimPayload = {
    v: CLAIM_VERSION,
    orderId: input.orderId,
    productId: input.productId,
    amountIls: input.amountIls,
    exp,
    ...(input.demo ? { demo: true } : {}),
  };
  const data = encodePayload(payload);
  const sig = sign(data, secret);
  return { ok: true, token: `${data}.${sig}` };
}

export function verifyCheckoutClaim(
  token: string | undefined | null,
): { ok: true; payload: CheckoutClaimPayload } | { ok: false; error: string } {
  if (!token || typeof token !== "string") {
    return { ok: false, error: "missing_claim" };
  }
  const secret = getSigningSecret();
  if (!secret) {
    return { ok: false, error: "server_misconfigured" };
  }
  const dot = token.lastIndexOf(".");
  if (dot === -1) return { ok: false, error: "malformed_claim" };
  const data = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(data, secret);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { ok: false, error: "bad_signature" };
    }
  } catch {
    return { ok: false, error: "bad_signature" };
  }
  const payload = decodePayload(data);
  if (!payload) return { ok: false, error: "invalid_payload" };
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return { ok: false, error: "expired_claim" };
  }
  return { ok: true, payload };
}
