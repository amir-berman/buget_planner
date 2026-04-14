import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "מדיניות פרטיות",
  description: "איסוף ושימוש במידע אישי",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-10 sm:px-6">
        <article className="mx-auto max-w-3xl text-ink">
          <h1 className="text-2xl font-bold">מדיניות פרטיות</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            מסמך מקום לפרטים על איסוף נתונים (למשל כתובת מייל לצורך שליחת קישורי
            רכישה), עוגיות אנליטיקה, וספקי תשלום (טרנזילה). יש להשלים פרטים
            מדויקים לפני עלייה לייצור.
          </p>
          <h2 className="mt-10 text-lg font-semibold">מה נאסף</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            בד״כ: כתובת מייל, פרטי עסקה בסיסיים הנדרשים לספק התשלום, ונתוני
            שימוש אנונימיים אם הופעלה אנליטיקה.
          </p>
          <h2 className="mt-10 text-lg font-semibold">שמירה ואבטחה</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            יש לתאר את אמצעי האחסון, משך השמירה, וזכויות הנושא לפי החוק החל
            בישראל.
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
