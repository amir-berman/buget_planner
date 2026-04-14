import "server-only";
import type { TranzilaEnv } from "./config";

/**
 * Performs the Tranzila handshake (token for iframe) via GET to tranzila71dt.cgi.
 * Response format is typically key=value lines or querystring; we extract `thtk`.
 */
export async function fetchHandshakeToken(
  config: TranzilaEnv,
  sumFormatted: string,
): Promise<{ ok: true; thtk: string } | { ok: false; error: string }> {
  const params = new URLSearchParams({
    sum: sumFormatted,
    TranzilaPW: config.terminalPassword,
    supplier: config.supplier,
    op: "1",
  });
  const url = `${config.handshakeUrl}?${params.toString()}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "text/plain, */*" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "network_error";
    return {
      ok: false,
      error: `שגיאת רשת ב-handshake מול טרנזילה (${msg}).`,
    };
  }
  const text = await res.text();
  if (!res.ok) {
    return {
      ok: false,
      error: `שגיאת HTTP ${res.status} ב-handshake מול טרנזילה.`,
    };
  }
  const thtk = extractThtk(text);
  if (!thtk) {
    return {
      ok: false,
      error:
        "לא נמצא אסימון thtk בתשובת טרנזילה — בדקו ספק, סיסמת טרמינל וכתובת handshake.",
    };
  }
  return { ok: true, thtk };
}

function extractThtk(body: string): string | null {
  const t = body.trim();
  const m = t.match(/[?&]thtk=([^&\s\r\n]+)/i);
  if (m?.[1]) {
    try {
      return decodeURIComponent(m[1]);
    } catch {
      return m[1];
    }
  }
  const line = t.match(/^thtk=([^\s\r\n]+)/im);
  if (line?.[1]) {
    try {
      return decodeURIComponent(line[1]);
    } catch {
      return line[1];
    }
  }
  if (/^[A-Za-z0-9+/=_-]{25,}$/.test(t) && !t.includes("=")) {
    return t;
  }
  return null;
}
