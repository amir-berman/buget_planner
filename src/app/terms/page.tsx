import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "תנאי שימוש",
  description: "תנאי שימוש ומדיניות מוצר דיגיטלי",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-10 sm:px-6">
        <article className="mx-auto max-w-3xl text-ink">
          <h1 className="text-2xl font-bold">תנאי שימוש</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            מסמך זה מספק מסגרת כללית לשימוש באתר וברכישת תבניות Google Sheets.
            יש להתאים מלל משפטי לפני עלייה לייצור.
          </p>
          <h2 className="mt-10 text-lg font-semibold">מוצר דיגיטלי ואי־החזרים</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            המוצרים הינם קבצים דיגיטליים עם גישה מיידית לאחר השלמת התשלום.
            בהתאם לכך, לא ניתן לבצע החזר כספי לאחר אספקת הקישורים, אלא אם נדרש
            אחרת על פי דין החל ומפורש במדיניות שתפורסם כאן.
          </p>
          <h2 className="mt-10 text-lg font-semibold">שימוש מותר</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            ניתן להשתמש בתבניות לצרכים אישיים ומשפחתיים. אין להפיץ, למכור מחדש
            או לשתף את הקבצים כמוצר עצמאי ללא אישור מפורש.
          </p>
          <h2 className="mt-10 text-lg font-semibold">אחריות</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            התבניות מסופקות כמות שהן (&quot;As-is&quot;). המשתמש אחראי לגיבוי
            הנתונים ולדיוק ההזנה בגיליונות.
          </p>
          <p className="mt-10 text-sm">
            <Link href="/" className="font-semibold text-accent hover:underline">
              חזרה לעמוד הבית
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
