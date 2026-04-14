# QA checklist (pre-production)

See also **[OPERATIONS.md](./OPERATIONS.md)** (internal APIs, diagnostics) and **[LAUNCH_NOTES.md](./LAUNCH_NOTES.md)** (production launch).

Run **`GET /api/internal/config-diagnostics`** first (Bearer `INTERNAL_ORDER_DEBUG_SECRET` in production; in local dev, auth is open if the secret is unset). The JSON includes `summary.productionLaunchBlockers`, `summary.templatesAndEmailReady` (Sheets + Resend), `summary.bundleReady` (Sheets + catalog only), `summary.tranzilaCheckoutReady`, `delivery.perProduct`, `delivery.links`, `resend`, and `checkout` — no secret values.

## Required environment (current code)

| Variable | Role |
|----------|------|
| `SITE_URL` or `NEXT_PUBLIC_SITE_URL` | Tranzila return URLs, metadata; **https** in production |
| `ORDER_SIGNING_SECRET` | ≥ 32 chars; signs checkout `claim` and fulfillment cookie |
| `SUPPORT_EMAIL` | Emails + footer `mailto` (placeholder used if unset) |
| `RESEND_API_KEY` + `EMAIL_FROM` | Outbound purchase emails (both required to send) |
| `DELIVERY_URL_FAMILY_MONTHLY`, `DELIVERY_URL_ANNUAL_GOALS` | HTTPS Sheet URLs for link ids `family-monthly` and `annual-goals` (bundle uses both) |
| `TRANZILA_SUPPLIER` + `TRANZILA_TERMINAL_PASSWORD` | Real checkout redirect (503 from `/api/checkout` if missing) |
| `INTERNAL_ORDER_DEBUG_SECRET` | **Production:** required for `/api/internal/*` (otherwise 404) |

Optional: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (durable orders across instances). Dev-only: `DELIVERY_ALLOW_PLACEHOLDER_URLS=1`, `CHECKOUT_DEMO_MODE=1`.

## Delivery success

- [ ] Config diagnostics: each catalog product has `delivery.perProduct[].ready: true` and each `delivery.links[*].resolves: true`.
- [ ] Set real `https://docs.google.com/spreadsheets/...` URLs for both `DELIVERY_URL_*` vars.
- [ ] Complete a test purchase (or demo mode): success page shows template buttons only when links resolve; email body matches.

## Duplicate prevention

- [ ] Reload `/success` with the same signed `claim`: idempotent fulfillment (single `emailSentAt`; no duplicate sends under normal replay).

## Bundle resolution

- [ ] `complete-bundle` shows two buttons / two email links (`family-monthly`, `annual-goals`).
- [ ] Diagnostics: `delivery.bundleIssues` is empty; `summary.bundleReady` is true.

## Missing / broken configuration

- [ ] Missing `DELIVERY_URL_*`: success page shows the amber “קישורי התבניות אינם זמינים” message; no fake sheet URLs.
- [ ] Missing Resend: email path returns `not_configured`; order state stays safe (see lifecycle).
- [ ] Missing `SITE_URL` / invalid URL: `/api/checkout` returns **503** with Hebrew error from `getServerSiteUrl()`.
- [ ] Missing Tranzila env: checkout returns **503** (not a fake success).

## Internal routes & resend

- [ ] `GET /api/internal/orders/:orderId` and `GET /api/internal/config-diagnostics` with correct Bearer in production.
- [ ] Without secret in production: **404** on internal routes. Wrong Bearer: **401**.
- [ ] `POST /api/internal/orders/:orderId/resend-email` on a paid order with valid delivery: returns fulfillment result JSON.

## Success page fallback

- [ ] Valid success gate but **no** fulfillment cookie: email fulfillment path skipped; on-page links still appear **if** delivery env resolves (cookie only needed for email + `markOrderPaid` path tied to sealed cookie).
- [ ] Invalid claim (amount ≠ catalog price, or cookie/claim mismatch): email path skipped with support-oriented copy; no erroneous fulfillment.

## Blocked until final Tranzila verification (not fake IPN)

- [ ] Trusting **webhook/IPN** payload alone for `markOrderPaid` / payment truth (TODO in `src/app/api/webhooks/tranzila/route.ts`).
- [ ] `TRANZILA_VERIFICATION_MODE=strict` with a working `verifyTranzilaTransaction()` (when implemented).
- [ ] Rich `providerRef` extraction from Tranzila payloads (`extractProviderRefFromTranzilaPayload` still returns `null` until fields are known).
