import "server-only";
import type { CheckoutClaimPayload } from "@/lib/order/types";
import { getTranzilaVerificationMode } from "./config";
import { verifyTranzilaTransaction } from "./verification";

export type AccessGate =
  | { kind: "full"; reason: "verified" | "redirect_trust" | "demo" }
  | { kind: "denied"; reason: string };

/**
 * Decides whether to expose digital product actions after Tranzila redirect.
 */
export async function resolveSuccessAccessGate(input: {
  payload: CheckoutClaimPayload;
  thtk?: string;
  index?: string;
}): Promise<AccessGate> {
  if (input.payload.demo === true) {
    if (
      process.env.NODE_ENV === "development" &&
      process.env.CHECKOUT_DEMO_MODE === "1"
    ) {
      return { kind: "full", reason: "demo" };
    }
    return { kind: "denied", reason: "demo_not_allowed" };
  }

  const hasRedirectProof =
    Boolean(input.thtk?.trim()) && Boolean(input.index?.trim());

  if (!hasRedirectProof) {
    return { kind: "denied", reason: "missing_tranzila_params" };
  }

  const mode = getTranzilaVerificationMode();
  if (mode === "strict") {
    const v = await verifyTranzilaTransaction({
      thtk: input.thtk!,
      index: input.index!,
    });
    if (v.ok) return { kind: "full", reason: "verified" };
    return { kind: "denied", reason: "verification_failed" };
  }

  return { kind: "full", reason: "redirect_trust" };
}
