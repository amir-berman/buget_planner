/**
 * Maps catalog template link id → env var holding the public Google Sheet URL.
 * Set in production: DELIVERY_URL_FAMILY_MONTHLY, DELIVERY_URL_ANNUAL_GOALS, etc.
 */
export function templateLinkIdToEnvName(linkId: string): string {
  return `DELIVERY_URL_${linkId.replace(/-/g, "_").toUpperCase()}`;
}

/**
 * Resolves the live template URL for a link id. Returns null if unset (strict).
 * Development: set DELIVERY_ALLOW_PLACEHOLDER_URLS=1 to use a safe docs.google.com stub when env is missing.
 */
export function resolveTemplateHref(linkId: string): string | null {
  const name = templateLinkIdToEnvName(linkId);
  const raw = process.env[name]?.trim();
  if (raw) {
    try {
      const u = new URL(raw);
      if (u.protocol !== "https:") return null;
      return u.toString();
    } catch {
      return null;
    }
  }
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.DELIVERY_ALLOW_PLACEHOLDER_URLS === "1"
  ) {
    return "https://docs.google.com/spreadsheets/";
  }
  return null;
}
