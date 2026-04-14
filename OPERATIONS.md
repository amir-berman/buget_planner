# Operations

All **`/api/internal/*`** routes use **`assertInternalDebugAuth`**:

- **Production:** set `INTERNAL_ORDER_DEBUG_SECRET`. Send `Authorization: Bearer <secret>`. If the secret is missing, internal APIs return **404** (not advertised).
- **Development:** if the secret is unset, routes are allowed without Bearer (avoid on shared machines—set the secret).

Never commit the secret or paste it into client-side code.

---

## Inspect an order

```http
GET /api/internal/orders/{orderId}
Authorization: Bearer <INTERNAL_ORDER_DEBUG_SECRET>
```

Returns flat order fields plus **`operational`** (payment/fulfillment status, `emailSentAt`, `lastError`, `providerRef`, delivery readiness, template summary).

---

## Resend purchase email

```http
POST /api/internal/orders/{orderId}/resend-email
Authorization: Bearer <INTERNAL_ORDER_DEBUG_SECRET>
```

For **paid** orders with valid delivery config, resets fulfillment flags and runs idempotent send again. See response JSON for `fulfillment` status. Use only for support/dev workflows.

---

## Configuration & delivery diagnostics

```http
GET /api/internal/config-diagnostics
Authorization: Bearer <INTERNAL_ORDER_DEBUG_SECRET>
```

Safe JSON only (booleans, codes, env **names**—no API keys):

- `summary.productionLaunchBlockers` — codes for misconfiguration  
- `summary.templatesAndEmailReady`, `bundleReady`, `tranzilaCheckoutReady`  
- `delivery.perProduct`, `delivery.links`, `delivery.bundleIssues`  
- `resend`, `siteUrl`, `orderSigning`, `checkout`  

Use this to debug missing `DELIVERY_URL_*`, Resend, or catalog/bundle issues.

---

## Debug delivery without exposing secrets

1. Call **config-diagnostics** and check `delivery.links` for each link id (`present` / `resolves`).  
2. Ensure env var names match `DELIVERY_URL_<LINK_ID>` with hyphens → underscores (e.g. `family-monthly` → `DELIVERY_URL_FAMILY_MONTHLY`).  
3. URLs must be valid **`https:`** (see `src/config/template-urls.ts`).  
4. In local dev only, `DELIVERY_ALLOW_PLACEHOLDER_URLS=1` allows a stub URL when vars are unset (ignored in production).

---

## Related

- **[QA_CHECKLIST.md](./QA_CHECKLIST.md)** — end-to-end QA  
- **[LAUNCH_NOTES.md](./LAUNCH_NOTES.md)** — production launch  
