import "server-only";

/**
 * Canonical site URL for server-side redirects (Tranzila ok/fail pages).
 * Prefer SITE_URL (server-only); NEXT_PUBLIC_SITE_URL may be duplicated for client needs.
 */
export function getServerSiteUrl(): { ok: true; url: URL } | { ok: false; error: string } {
  const raw =
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "";
  if (!raw) {
    return {
      ok: false,
      error: "SITE_URL או NEXT_PUBLIC_SITE_URL חסרים — נדרש לכתובת חזרה מטרנזילה.",
    };
  }
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && process.env.NODE_ENV === "production") {
      return { ok: false, error: "SITE_URL חייב להיות https בפרודקשן." };
    }
    return { ok: true, url };
  } catch {
    return { ok: false, error: "SITE_URL לא תקין." };
  }
}

export function getMetadataBaseUrl(): URL {
  const raw =
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");
  if (!raw) {
    return new URL("https://invalid.local");
  }
  try {
    return new URL(raw);
  } catch {
    return new URL("https://invalid.local");
  }
}
