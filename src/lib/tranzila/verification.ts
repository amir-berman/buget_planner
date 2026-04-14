import "server-only";

export type TranzilaRedirectParams = {
  thtk?: string;
  index?: string;
  /** Some terminals echo the supplier transaction id */
  ConfirmationCode?: string;
};

/**
 * Server-to-server verification of a completed Tranzila transaction.
 *
 * TODO(webhook): Tranzila may provide a dedicated verify CGI or IPN signature —
 * replace this stub with the documented verification call + persist Order as `paid`
 * only after verification succeeds (and optionally after webhook confirmation).
 *
 * TODO(webhook): Add POST /api/webhooks/tranzila — validate source IP / shared secret,
 * idempotently mark orders paid, trigger email delivery.
 */
export async function verifyTranzilaTransaction(_input: {
  thtk: string;
  index: string;
}): Promise<{ ok: true } | { ok: false; reason: string }> {
  void _input;
  return {
    ok: false,
    reason: "verification_not_configured",
  };
}
