const steps = [
  { n: "1", title: "בוחרים מוצר", body: "בודד או חבילה — לפי רמת המעורבות שלכם." },
  { n: "2", title: "משלמים בטרנזילה", body: "תשלום מאובטח בשקלים, מותאם לישראל." },
  { n: "3", title: "מקבלים גישה", body: "דף הצלחה + מייל עם קישורי הגיליונות." },
  { n: "4", title: "מעתיקים לדרייב", body: "שומרים עותק אישי ומתאימים למשפחה." },
];

export function HowItWorks() {
  return (
    <section className="px-4 py-16 sm:px-6" id="how">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-2xl font-bold text-ink sm:text-3xl">
          איך זה עובד?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm text-ink-muted sm:text-base">
          מסלול קצר שנבנה לתנועה מנייד — מאינסטגרם ועד קובץ פתוח בדקות.
        </p>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className="relative rounded-2xl border border-sand-deep bg-surface p-5 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
