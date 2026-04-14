# Launch notes (production)

## 1. Prerequisites

- Node.js **≥ 18.18** (see `package.json` `engines`).
- Hosting that supports **Next.js** (e.g. Vercel, Node server, or container).
- **Domain** and **HTTPS** for production `SITE_URL` / `NEXT_PUBLIC_SITE_URL`.

## 2. Required configuration (minimum)

Set these in the host environment (not committed):

| Area | Variables | Notes |
|------|-----------|--------|
| **Core** | `SITE_URL` or `NEXT_PUBLIC_SITE_URL` | HTTPS in production; used for Tranzila return URLs |
| | `ORDER_SIGNING_SECRET` | ≥ 32 characters |
| | `SUPPORT_EMAIL` | Real address for emails and footer mailto |
| **Delivery** | `DELIVERY_URL_FAMILY_MONTHLY`, `DELIVERY_URL_ANNUAL_GOALS` | Public `https://` Google Sheet URLs matching catalog link ids |
| **Email** | `RESEND_API_KEY`, `EMAIL_FROM` | Verified sender in Resend |
| **Tranzila** | `TRANZILA_SUPPLIER`, `TRANZILA_TERMINAL_PASSWORD` | Real card checkout |
| **Internal QA** | `INTERNAL_ORDER_DEBUG_SECRET` | **Required in production** for `/api/internal/*`; without it those routes return **404** |

Use **`GET /api/internal/config-diagnostics`** with `Authorization: Bearer <INTERNAL_ORDER_DEBUG_SECRET>` to confirm readiness before go-live.

## 3. Optional but recommended

| Variables | Purpose |
|-----------|---------|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Durable, multi-instance order storage |
| `GA4_API_SECRET`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Server/client analytics (if used) |

## 4. Deploy steps (typical)

1. Connect repository to the host; set **all** required env vars in the dashboard.
2. Run `npm run build` in CI or rely on platform build; fix any failures.
3. After deploy, hit `/` and `/checkout` smoke tests; complete a **test** payment in Tranzila’s test mode if available.
4. Call **config-diagnostics** and confirm `summary.productionLaunchBlockers` is empty (or only acceptable items you accept).
5. Walk through **[QA_CHECKLIST.md](./QA_CHECKLIST.md)**.

## 5. Known limitations (not finalized)

- **Tranzila IPN / webhook verification** — the app does **not** mark orders paid from the webhook alone until verification is implemented per Tranzila docs. Payment is still reflected when the **success** path runs with a valid gate and fulfillment flow as designed today.
- **`TRANZILA_VERIFICATION_MODE=strict`** — requires a working server-side verify implementation (not shipped as final).
- **`extractProviderRefFromTranzilaPayload`** — returns `null` until real field mapping exists.

Do **not** treat webhook payload as proof of payment until those items are done.

## 6. Rollback

- Revert deployment to previous build; order data in Redis (if used) is retained unless keys are flushed.
