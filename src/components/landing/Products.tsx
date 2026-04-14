import Link from "next/link";
import { formatIls, products } from "@/config/products";

export function Products() {
  return (
    <section className="bg-surface px-4 py-16 sm:px-6" id="products">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">
            בחרו את המסלול שנכון לכם
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-ink-muted sm:text-base">
            מוצרים בודדים לכל שלב, או חבילה אחת שמחברת בין חודש לשנה — עם
            הדגשה ברורה לערך.
          </p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {products.map((product) => {
            const isBundle = product.highlight;
            return (
              <article
                key={product.id}
                className={
                  isBundle
                    ? "relative flex flex-col rounded-3xl border-2 border-accent bg-gradient-to-b from-accent-soft to-surface p-6 shadow-lift ring-2 ring-accent/20 lg:-translate-y-1 lg:scale-[1.02]"
                    : "flex flex-col rounded-3xl border border-sand-deep bg-sand/50 p-6 shadow-card"
                }
              >
                {product.badge ? (
                  <span className="mb-4 inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
                    {product.badge}
                  </span>
                ) : (
                  <span className="mb-4 text-xs font-semibold text-ink-soft">
                    מוצר בודד
                  </span>
                )}
                <h3 className="text-xl font-bold text-ink">{product.name}</h3>
                <p className="mt-2 text-sm text-ink-muted">{product.tagline}</p>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-muted">
                  {product.description}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-ink-muted">
                  {product.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="text-accent" aria-hidden>
                        •
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 border-t border-sand-deep pt-6">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-3xl font-bold text-ink">
                      {formatIls(product.priceIls)}
                    </span>
                    {product.compareAtIls ? (
                      <span className="text-sm text-ink-soft line-through">
                        {formatIls(product.compareAtIls)}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">מחיר כולל מע״מ</p>
                  <Link
                    href={`/checkout?product=${product.id}`}
                    className={
                      isBundle
                        ? "mt-4 flex w-full items-center justify-center rounded-full bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover"
                        : "mt-4 flex w-full items-center justify-center rounded-full border border-ink/10 bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-muted"
                    }
                  >
                    המשך לרכישה
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
