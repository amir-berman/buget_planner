# Budget Planner (תכנון תקציב Pro)

Hebrew RTL marketing site and checkout flow for selling **Google Sheets budget templates** in ILS, with server-signed checkout claims, optional Redis-backed orders, **Resend** email delivery, and **Tranzila** payment integration.

## What this project does

- Presents products (individual sheets + bundle) on a landing page.
- Runs checkout: collects email, creates a server-signed `claim`, redirects to Tranzila for payment, returns to `/success` with fulfillment paths.
- Sends purchase emails with template links when **Resend** and **delivery URLs** are configured.
- Persists order state (Upstash Redis or in-memory fallback) for idempotent fulfillment.

## Architecture (high level)

- **Next.js 15** (App Router), **TypeScript**, **Tailwind** — Hebrew RTL via root layout.
- **Catalog** — `src/config/products.ts` (products and template link ids).
- **Delivery URLs** — env vars `DELIVERY_URL_*` resolved per link id (`src/config/template-urls.ts`, `src/config/delivery.ts`).
- **Orders** — `src/lib/order/order-store.ts`, lifecycle in `src/lib/order/lifecycle.ts` (`createOrderDraft`, `markOrderPaid`, `fulfillPaidOrder`, resend helper).
- **Fulfillment** — `src/lib/order/fulfill.ts` (success-page path), email in `src/lib/email/`.
- **Tranzila** — initiate + success access gate + webhook (`src/lib/tranzila/`, `src/app/api/webhooks/tranzila/route.ts`).

## User flow

**Instagram (or ads) → Landing (`/`) → Checkout (`/checkout`) → Tranzila payment → Success (`/success`) → Email + on-page links**

1. User arrives from social/ad traffic to the landing page.
2. Chooses a product and opens checkout; enters email and accepts terms.
3. Server creates order draft, sets fulfillment cookie, redirects to Tranzila.
4. After payment, Tranzila redirects back with parameters; success page verifies access (mode-dependent), runs fulfillment when cookie + claim align, shows template buttons when delivery env is valid.
5. Customer receives email with the same links (if Resend is configured).

## Current status

- **Tranzila redirect / handshake** can be used for real checkout when env is set.
- **Final Tranzila IPN verification** and trusting webhook-only payment confirmation are **not** implemented yet (see `src/app/api/webhooks/tranzila/route.ts` and `LAUNCH_NOTES.md`).
- Success flow still works with the existing signed-claim + access gate model.

## Run locally

```bash
npm install
cp .env.example .env.local
# Edit .env.local — at minimum ORDER_SIGNING_SECRET (≥32 chars), SITE_URL, and vars you need for the path you test.
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful commands:

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check (no emit) |

## Environment variables

Copy **`.env.example`** to `.env.local` and fill values. Sections:

- **Core** — site URL, order signing, support email  
- **Delivery** — `DELIVERY_URL_*` for each template link id in the catalog  
- **Email** — Resend API key and `EMAIL_FROM`  
- **Tranzila** — supplier credentials and optional overrides  
- **Debug / internal** — `INTERNAL_ORDER_DEBUG_SECRET` for `/api/internal/*` in production  
- **Optional** — Redis, GA, demo flags  

See also **`LAUNCH_NOTES.md`** for production launch order.

## Diagnostics endpoint

`GET /api/internal/config-diagnostics`

- **Production:** requires `INTERNAL_ORDER_DEBUG_SECRET`; send header `Authorization: Bearer <secret>`. If the secret is unset in production, internal routes return **404**.
- **Development:** if the secret is unset, the route is open (lock down shared dev envs by setting the secret).

Response includes readiness flags, per-product delivery, Resend status, and **no secret values**.

## Operations & QA

- **[OPERATIONS.md](./OPERATIONS.md)** — inspect orders, resend email, debug delivery, use diagnostics.
- **[QA_CHECKLIST.md](./QA_CHECKLIST.md)** — pre-production QA steps.
- **[LAUNCH_NOTES.md](./LAUNCH_NOTES.md)** — deploy and configuration checklist.

## License

Private project (`"private": true` in `package.json`). Adjust as needed.
