import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand-deep/80 bg-sand/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="text-sm font-semibold text-ink sm:text-base">
          תכנון תקציב <span className="text-accent">Pro</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm text-ink-muted sm:gap-5">
          <a href="#products" className="hover:text-ink">
            מוצרים
          </a>
          <a href="#faq" className="hover:text-ink">
            שאלות
          </a>
          <Link
            href="/checkout?product=complete-bundle"
            className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white shadow-card transition hover:bg-ink-muted sm:text-sm"
          >
            קנייה מהירה
          </Link>
        </nav>
      </div>
    </header>
  );
}
