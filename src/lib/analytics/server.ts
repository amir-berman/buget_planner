import "server-only";

type Params = Record<string, string | number | boolean | undefined>;

/**
 * Server-side analytics + structured logs. No secrets logged.
 * Optional GA4 Measurement Protocol when GA4_API_SECRET + NEXT_PUBLIC_GA_MEASUREMENT_ID are set.
 */
export async function logServerAnalytics(
  event: string,
  params?: Params,
): Promise<void> {
  const safe = { ...params };
  if (process.env.NODE_ENV === "development") {
    console.info(`[analytics] ${event}`, safe);
  } else {
    console.info(JSON.stringify({ event, ...safe, ts: Date.now() }));
  }

  const mid = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const secret = process.env.GA4_API_SECRET?.trim();
  const cid = "server";
  if (
    mid?.startsWith("G-") &&
    secret &&
    process.env.NODE_ENV === "production"
  ) {
    try {
      const measurementId = mid;
      await fetch(
        `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurementId)}&api_secret=${encodeURIComponent(secret)}`,
        {
          method: "POST",
          body: JSON.stringify({
            client_id: cid,
            events: [
              {
                name: event,
                params: Object.fromEntries(
                  Object.entries(safe).filter(([, v]) => v !== undefined) as [
                    string,
                    string | number | boolean,
                  ][],
                ),
              },
            ],
          }),
        },
      );
    } catch {
      /* non-fatal */
    }
  }
}
