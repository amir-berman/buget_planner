"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import type { Product } from "@/config/products";
import { formatIls } from "@/config/products";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { trackBeginCheckout } from "@/lib/analytics";

const REFUND_LABEL =
  "אני מאשר כי מדובר במוצר דיגיטלי ולא ניתן לקבל החזר";

type Props = {
  product: Product;
};

function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

export function CheckoutClient({ product }: Props) {
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [demoAvailable, setDemoAvailable] = useState(false);
  const [demoPending, setDemoPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout/demo-available")
      .then((r) => r.json())
      .then((d: { available?: boolean }) => {
        if (!cancelled && d.available) setDemoAvailable(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function handlePay() {
    setMessage(null);
    if (!isValidEmail(email)) {
      setMessage("נא להזין כתובת מייל תקינה.");
      return;
    }
    if (!accepted) {
      setMessage("יש לאשר את מדיניות אי-ההחזר.");
      return;
    }
    trackBeginCheckout(product.id);
    startTransition(async () => {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          refundAcknowledged: accepted,
          customerEmail: email.trim(),
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        redirectUrl?: string;
      };
      if (!res.ok) {
        setMessage(data.message ?? "שגיאה בהפעלת התשלום.");
        return;
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      setMessage("תשובה לא צפויה מהשרת.");
    });
  }

  function handleDemo() {
    setMessage(null);
    if (!isValidEmail(email)) {
      setMessage("למצב דמו עם מייל, נא למלא מייל תקין.");
      return;
    }
    setDemoPending(true);
    fetch("/api/checkout/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        customerEmail: email.trim(),
      }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          message?: string;
          redirectUrl?: string;
        };
        if (!res.ok) {
          setMessage(data.message ?? "מצב דמו לא זמין.");
          return;
        }
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
        }
      })
      .catch(() => setMessage("שגיאת רשת."))
      .finally(() => setDemoPending(false));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-lg">
          <p className="text-sm text-ink-muted">
            <Link href="/#products" className="text-accent hover:underline">
              חזרה לבחירת מוצר
            </Link>
          </p>
          <h1 className="mt-4 text-2xl font-bold text-ink">סיכום לפני תשלום</h1>
          <div className="mt-6 rounded-2xl border border-sand-deep bg-surface p-6 shadow-card">
            <p className="text-sm text-ink-soft">מוצר</p>
            <p className="text-lg font-semibold text-ink">{product.name}</p>
            <p className="mt-2 text-sm text-ink-muted">{product.tagline}</p>
            <div className="mt-6 flex items-baseline justify-between border-t border-sand-deep pt-4">
              <span className="text-sm text-ink-muted">לתשלום</span>
              <span className="text-2xl font-bold text-ink">
                {formatIls(product.priceIls)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-soft">מחיר בשקלים (₪) כולל מע״מ</p>
          </div>

          <label className="mt-6 block">
            <span className="text-sm font-medium text-ink">מייל למשלוח התבניות</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-sand-deep bg-surface px-4 py-3 text-sm text-ink outline-none ring-accent/30 focus:ring-2"
              placeholder="your-email@domain.com"
            />
          </label>

          <label className="mt-6 flex cursor-pointer gap-3 rounded-2xl border border-sand-deep bg-sand/50 p-4 text-sm leading-relaxed text-ink">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-sand-deep text-accent focus:ring-accent"
            />
            <span>{REFUND_LABEL}</span>
          </label>

          <button
            type="button"
            disabled={!accepted || isPending}
            onClick={handlePay}
            className="mt-6 flex w-full items-center justify-center rounded-full bg-accent px-4 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "מכין בקשה…" : "המשך לתשלום מאובטח (טרנזילה)"}
          </button>

          {message ? (
            <p
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              role="status"
            >
              {message}
            </p>
          ) : null}

          <p className="mt-6 text-center text-xs text-ink-soft">
            התשלום מופעל בצד השרת; פרטי טרמינל וסיסמאות אינם נחשפים לדפדפן.
          </p>

          {demoAvailable && accepted ? (
            <div className="mt-8 rounded-2xl border border-dashed border-ink/20 bg-sand/80 p-4 text-center">
              <p className="text-xs text-ink-muted">
                מצב דמו (פיתוח בלבד, דורש CHECKOUT_DEMO_MODE)
              </p>
              <button
                type="button"
                disabled={demoPending}
                onClick={handleDemo}
                className="mt-3 text-sm font-semibold text-accent hover:underline disabled:opacity-50"
              >
                {demoPending ? "טוען…" : "מעבר לדף הצלחה לדוגמה (ללא טרנזילה)"}
              </button>
            </div>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
