const points = [
  {
    title: "מבנה מוכן — לא צריך להמציא",
    body: "קטגוריות, טבלאות וסיכומים שמכוונים אתכם מהרגע הראשון.",
  },
  {
    title: "בשפה שאתם מדברים בבית",
    body: "ממשק ושמות שדות בעברית, עם דגש על בהירות לשני בני הזוג.",
  },
  {
    title: "חיבור בין חודש לשנה",
    body: "בחבילה המלאה יש גשר לוגי בין מעקב שוטף ליעדים שנתיים.",
  },
  {
    title: "נשארים בגוגל שיטס",
    body: "בלי ייבוא בנק אוטומטי מסובך: פשוט, שקוף ונשלט על ידכם.",
  },
];

export function Solution() {
  return (
    <section className="px-4 py-16 sm:px-6" id="solution">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">
            הפתרון: תבניות פרימיום שמכבדות את הזמן שלכם
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
            בנינו את הגיליונות כדי שתעברו מהר מרעיון לפעולה: להזין נתונים,
            לראות מגמות, ולקבל החלטות בשקט.
          </p>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {points.map((p) => (
            <li
              key={p.title}
              className="flex gap-4 rounded-2xl border border-sand-deep bg-surface p-6 shadow-card"
            >
              <span
                className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent"
                aria-hidden
              >
                ✓
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {p.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
