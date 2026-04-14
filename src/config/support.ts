const SUPPORT_PLACEHOLDER = "support-not-configured@invalid";

/** True when SUPPORT_EMAIL is set (recommended for production emails & footer). */
export function isSupportEmailConfigured(): boolean {
  return Boolean(process.env.SUPPORT_EMAIL?.trim());
}

/** Support contact for emails & mailto — set SUPPORT_EMAIL in production. */
export function getSupportEmail(): string {
  const s = process.env.SUPPORT_EMAIL?.trim();
  if (s) return s;
  return SUPPORT_PLACEHOLDER;
}
