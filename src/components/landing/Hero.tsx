import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        aria-hidden
      >
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-accent-soft blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-sand-deep blur-2xl" />
      </div>
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium text-accent sm:text-base">
          תבניות Google Sheets בעברית • תשלום מאובטח בישראל
        </p>
        <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl">
          תקציב משפחתי ברור — בלי אקסל מסובך ובלי אפליקציות חודשיות
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">
          קבלו גיליונות מעוצבים, מוכנים לשימוש מיידי, עם מבנה שמוביל אתכם
          צעד־אחר־צעד: מעקב חודשי, תכנון שנתי ויעדים שאפשר לעמוד בהם.
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href="#products"
            className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-accent-hover"
          >
            בחירת מוצר
          </a>
          <Link
            href="/checkout?product=complete-bundle"
            className="inline-flex items-center justify-center rounded-full border border-sand-deep bg-surface px-6 py-3 text-sm font-semibold text-ink shadow-sm transition hover:border-accent/40 hover:bg-accent-soft"
          >
            חבילה מלאה — מהיר ובטוח
          </Link>
        </div>
        <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-soft sm:text-sm">
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            מחיר בשקלים (₪) בלבד
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            גישה מיידית אחרי רכישה
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            מתאים לנייד — תנועה מאינסטגרם
          </li>
        </ul>
      </div>
    </section>
  );
}
