import type { Metadata } from "next";
import Link from "next/link";
import { getProductById } from "@/config/products";
import { CheckoutClient } from "./CheckoutClient";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "תשלום",
  description: "סיכום רכישה והמשך לתשלום מאובטח",
};

type Props = {
  searchParams: Promise<{ product?: string }>;
};

export default async function CheckoutPage({ searchParams }: Props) {
  const { product: productId } = await searchParams;
  const product = productId ? getProductById(productId) : undefined;

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-ink">לא נבחר מוצר תקין</h1>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            חזרו לעמוד הבית ובחרו מחדש את המוצר שמתאים לכם.
          </p>
          <Link
            href="/#products"
            className="mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            לבחירת מוצר
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return <CheckoutClient product={product} />;
}
