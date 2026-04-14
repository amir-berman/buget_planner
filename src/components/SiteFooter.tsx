import Link from "next/link";
import { getSupportEmail } from "@/config/support";

export function SiteFooter() {
  const support = getSupportEmail();
  return (
    <footer className="border-t border-sand-deep bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-semibold text-ink">תכנון תקציב Pro</p>
          <p className="mt-1 text-sm text-ink-soft">
            תבניות Google Sheets בעברית, מוכנות לשימוש מיידי.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-ink-muted">
          <Link href="/terms" className="hover:text-ink">
            תנאי שימוש
          </Link>
          <Link href="/privacy" className="hover:text-ink">
            מדיניות פרטיות
          </Link>
          <a href={`mailto:${support}`} className="hover:text-ink">
            צור קשר
          </a>
        </div>
      </div>
      <div className="border-t border-sand-deep py-4 text-center text-xs text-ink-soft">
        © {new Date().getFullYear()} כל הזכויות שמורות.
      </div>
    </footer>
  );
}
