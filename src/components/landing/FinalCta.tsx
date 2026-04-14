import Link from "next/link";
import { formatIls, products } from "@/config/products";

export function FinalCta() {
  const bundle = products.find((p) => p.highlight);
  if (!bundle) return null;

  return (
    <section className="px-4 py-16 sm:px-6" id="cta">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-ink px-6 py-12 text-center text-white shadow-lift sm:px-10">
        <p className="text-sm font-medium text-accent-soft">
          מוכנים להתחיל בלי להתפשר?
        </p>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
          החבילה המלאה — חיסכון מובנה + שליטה שנתית
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
          רכישה אחת, שני גיליונות, וסדר במקום בלגן. מתאים במיוחד למשפחות
          שרוצות עקביות אמיתית.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={`/checkout?product=${bundle.id}`}
            className="inline-flex w-full items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover sm:w-auto"
          >
            רכישת חבילה — {formatIls(bundle.priceIls)}
          </Link>
          <a
            href="#products"
            className="inline-flex w-full items-center justify-center rounded-full border border-white/25 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
          >
            השוואת מוצרים
          </a>
        </div>
      </div>
    </section>
  );
}
