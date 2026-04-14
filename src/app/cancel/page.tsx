import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { verifyCheckoutClaim } from "@/lib/order/signed-claim";

export const metadata: Metadata = {
  title: "התשלום בוטל",
  description: "התשלום לא הושלם",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

export default async function CancelPage({ searchParams }: Props) {
  const sp = await searchParams;
  const claimRaw = first(sp.claim);
  const claimResult = claimRaw ? verifyCheckoutClaim(claimRaw) : null;
  const orderHint =
    claimResult?.ok === true ? claimResult.payload.orderId : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink">התשלום לא הושלם</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
          לא חויבתם. אם זה היה בטעות, אפשר לחזור לבחירת המוצר ולנסות שוב.
        </p>
        {orderHint ? (
          <p className="mt-4 font-mono text-xs text-ink-soft">
            הזמנה שלא חויבה: {orderHint}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#products"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            חזרה לרכישה
          </Link>
          <Link
            href="/"
            className="rounded-full border border-sand-deep px-6 py-3 text-sm font-semibold text-ink hover:bg-surface"
          >
            לעמוד הבית
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
