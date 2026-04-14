import "server-only";

export type TranzilaEnv = {
  supplier: string;
  terminalPassword: string;
  handshakeUrl: string;
  directHost: string;
  credType: string;
  maxpay: string;
  lang: string;
  tranmode: string;
  currency: string;
};

export function getTranzilaEnv():
  | { ok: true; config: TranzilaEnv }
  | { ok: false; error: string } {
  const supplier = process.env.TRANZILA_SUPPLIER?.trim();
  const terminalPassword = process.env.TRANZILA_TERMINAL_PASSWORD?.trim();
  if (!supplier || !terminalPassword) {
    return {
      ok: false,
      error:
        "חסרים TRANZILA_SUPPLIER / TRANZILA_TERMINAL_PASSWORD (צד שרת בלבד).",
    };
  }
  const config: TranzilaEnv = {
    supplier,
    terminalPassword,
    handshakeUrl:
      process.env.TRANZILA_HANDSHAKE_URL?.trim() ||
      "https://secure5.tranzila.com/cgi-bin/tranzila71dt.cgi",
    directHost:
      process.env.TRANZILA_DIRECT_HOST?.trim() || "direct.tranzila.com",
    credType: process.env.TRANZILA_CRED_TYPE?.trim() || "1",
    maxpay: process.env.TRANZILA_MAXPAY?.trim() || "36",
    lang: process.env.TRANZILA_LANG?.trim() || "il",
    tranmode: process.env.TRANZILA_TRANMODE?.trim() || "AK",
    currency: process.env.TRANZILA_CURRENCY?.trim() || "1",
  };
  return { ok: true, config };
}

/**
 * Controls how much we trust redirect params vs server verification.
 * - strict: require server verification API to succeed (when implemented).
 * - redirect: allow access when signed claim + thtk + index present (no API yet).
 * @see src/lib/tranzila/verification.ts
 */
export function getTranzilaVerificationMode(): "strict" | "redirect" {
  const m = process.env.TRANZILA_VERIFICATION_MODE?.trim().toLowerCase();
  return m === "strict" ? "strict" : "redirect";
}
