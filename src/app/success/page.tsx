import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { formatIls, getProductById, type ProductId } from "@/config/products";
import { canFulfillProduct } from "@/lib/fulfillment/delivery-assurance";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PurchaseSuccessTracker } from "@/components/PurchaseSuccessTracker";
import { verifyCheckoutClaim } from "@/lib/order/signed-claim";
import { resolveSuccessAccessGate } from "@/lib/tranzila/success-access";
import { runPostPurchaseEmail } from "@/lib/order/fulfill";
import { COOKIE_NAME } from "@/lib/order/fulfillment-seal";

export const metadata: Metadata = {
  title: "תשלום הושלם",
  description: "סיכום רכישה וקישורי גישה לתבניות",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

function gateMessage(reason: string): string {
  const map: Record<string, string> = {
    missing_tranzila_params:
      "לא התקבלו מספיק נתונים מטרנזילה (למשל אסימון אישור). אם חויבתם, שמרו את מספר ההזמנה ופנו לתמיכה.",
    verification_failed:
      "לא הצלחנו לאמת את העסקה מול טרנזילה. פנו לתמיכה עם מספר ההזמנה.",
    demo_not_allowed: "מצב דמו אינו זמין.",
    server_misconfigured: "השרת אינו מוגדר כראוי (חתימת הזמנות).",
  };
  return map[reason] ?? "לא ניתן להציג גישה לקבצים כרגע. נסו שוב או צרו קשר.";
}

function emailNote(
  status: Awaited<ReturnType<typeof runPostPurchaseEmail>>,
  templateLinksAvailable: boolean,
): string | null {
  if (status.kind === "sent") {
    return "שלחנו את קישורי התבניות למייל שציינתם בעת הרכישה.";
  }
  if (status.kind === "already_sent") {
    return "מייל עם הקישורים כבר נשלח קודם לעסקה זו.";
  }
  if (status.kind === "failed") {
    return templateLinksAvailable
      ? "לא הצלחנו לשלוח מייל כרגע — השתמשו בכפתורים למטה (אותם קישורים)."
      : "לא הצלחנו לשלוח מייל כרגע — פנו לתמיכה עם מספר ההזמנה.";
  }
  if (status.kind === "not_configured") {
    return "שליחת מייל אוטומטית תופעל לאחר הגדרת Resend בשרת.";
  }
  if (status.kind === "invalid_delivery") {
    return "קישורי המשלוח אינם מוגדרים כהלכה בשרת — צרו קשר עם התמיכה וציינו את מספר ההזמנה.";
  }
  if (status.kind === "skipped" && status.reason === "bad_cookie") {
    return "לא זיהינו את פרטי המשלוח מהדפדפן — הקישורים זמינים בדף זה.";
  }
  if (status.kind === "skipped" && status.reason === "invalid_claim") {
    return "לא ניתן לאמת את פרטי ההזמנה לשליחת מייל — פנו לתמיכה עם מספר ההזמנה.";
  }
  return null;
}

export default async function SuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const claimRaw = first(sp.claim);
  const claimResult = verifyCheckoutClaim(claimRaw);

  if (!claimResult.ok) {
    const misconfigured = claimResult.error === "server_misconfigured";
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-ink">לא ניתן לאמת את ההזמנה</h1>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            {misconfigured
              ? "חסר ORDER_SIGNING_SECRET בשרת — לא ניתן לפתוח קישורי רכישה."
              : "הקישור פג תוקף, שונה, או חסר. חזרו לעמוד הבית או השתמשו בקישור מהמייל לאחר רכישה."}
          </p>
          <Link
            href="/"
            className="mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            לעמוד הבית
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const { payload } = claimResult;
  const product = getProductById(payload.productId);
  if (!product) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-ink">מוצר לא נמצא במערכת</h1>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            פנו לתמיכה עם מספר ההזמנה.
          </p>
          <p className="mt-4 font-mono text-xs text-ink-soft">{payload.orderId}</p>
          <Link
            href="/"
            className="mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            לעמוד הבית
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const thtk = first(sp.thtk) ?? first(sp.Thtk);
  const index = first(sp.index) ?? first(sp.Index);

  const gate = await resolveSuccessAccessGate({
    payload,
    thtk,
    index,
  });

  const showAssets = gate.kind === "full";
  const isDemo = gate.kind === "full" && gate.reason === "demo";

  const cookieStore = await cookies();
  const fulfillmentCookie = cookieStore.get(COOKIE_NAME)?.value;

  const deliveryReadiness = showAssets
    ? canFulfillProduct(payload.productId as ProductId)
    : null;

  const emailStatus = await runPostPurchaseEmail({
    accessGranted: showAssets,
    payload,
    fulfillmentCookieValue: fulfillmentCookie,
  });

  const emailHint = showAssets
    ? emailNote(emailStatus, !!deliveryReadiness?.ok)
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-lg">
          {showAssets ? (
            <PurchaseSuccessTracker
              orderId={payload.orderId}
              productId={payload.productId}
            />
          ) : null}
          {showAssets ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-center text-sm font-medium text-emerald-950">
              {isDemo
                ? "מצב דמו — ללא חיוב אמיתי"
                : "התשלום אושר — תודה על הרכישה!"}
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-950">
              {gateMessage(gate.reason)}
            </div>
          )}

          <h1 className="mt-8 text-2xl font-bold text-ink">סיכום רכישה</h1>
          <div className="mt-6 space-y-3 rounded-2xl border border-sand-deep bg-surface p-6 shadow-card text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">מוצר</span>
              <span className="font-semibold text-ink text-end">{product.name}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">סכום בתשלום</span>
              <span className="font-semibold text-ink">
                {formatIls(payload.amountIls)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">מספר הזמנה</span>
              <span className="font-mono text-xs text-ink break-all text-end">
                {payload.orderId}
              </span>
            </div>
          </div>

          {emailHint ? (
            <p className="mt-4 rounded-xl border border-sand-deep bg-sand/60 px-4 py-3 text-sm text-ink-muted">
              {emailHint}
            </p>
          ) : null}

          {showAssets ? (
            <>
              <h2 className="mt-10 text-lg font-semibold text-ink">
                גישה לתבניות (Google Sheets)
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                לחצו על הכפתורים כדי לפתוח. מומלץ לשכפל לחשבון Google שלכם דרך
                קובץ → בצע עותק.
              </p>
              {deliveryReadiness?.ok ? (
                <div className="mt-4 flex flex-col gap-3">
                  {deliveryReadiness.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-muted"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
                  קישורי התבניות אינם זמינים כרגע מהשרת. אם חויבתם, צרו קשר עם
                  התמיכה וציינו את מספר ההזמנה.
                </p>
              )}

              <div className="mt-10 rounded-2xl border border-sand-deep bg-sand/60 p-5 text-sm leading-relaxed text-ink-muted">
                <p className="font-semibold text-ink">לא קיבלתם מייל?</p>
                <p className="mt-2">
                  בדקו בתיקיית ספאם. אם עדיין אין — השתמשו בכפתורים למעלה: אותה
                  גישה כמו במייל.
                </p>
              </div>
            </>
          ) : (
            <p className="mt-8 text-sm text-ink-muted">
              אם בוצע חיוב, צרו קשר עם התמיכה וציינו את מספר ההזמנה לעיל.
            </p>
          )}

          <Link
            href="/"
            className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-sand-deep py-3 text-sm font-semibold text-ink hover:bg-surface"
          >
            חזרה לעמוד הבית
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
