import "server-only";

/**
 * Internal ops: require INTERNAL_ORDER_DEBUG_SECRET as Bearer when set.
 * Without secret: production returns not found; development allows (restrict shared dev envs).
 */
export function assertInternalDebugAuth(req: Request): { ok: true } | { ok: false; status: number } {
  const secret = process.env.INTERNAL_ORDER_DEBUG_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, status: 404 };
    }
    return { ok: true };
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return { ok: false, status: 401 };
  }
  return { ok: true };
}
