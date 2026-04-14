const items = [
  {
    title: "ההוצאות \"נשכחות\" עד סוף החודש",
    body: "כשאין מבנה אחיד, קשה לזהות דליפות קטנות שהופכות לסכום גדול.",
  },
  {
    title: "אפליקציות יקרות ומסובכות",
    body: "רוב הכלים דורשים מנוי חודשי או למידה ארוכה — במקום שקט נפשי.",
  },
  {
    title: "אין תמונה מלאה של השנה",
    body: "מעקב חודשי בלבד לא תמיד מחבר ליעדים ארוכי טווח כמו חיסכון או חופשה.",
  },
];

export function Problem() {
  return (
    <section className="bg-surface px-4 py-16 sm:px-6" id="problem">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-2xl font-bold text-ink sm:text-3xl">
          למה תקציב נשמע פשוט — אבל בפועל זה לא ככה?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-ink-muted sm:text-base">
          רוב המשפחות מתחילות בזום, נרשמות לבנק, ואז מאבדות עקביות. חוסר
          שפה משותפת בין בני הזוג מקשה עוד יותר.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-sand-deep bg-sand/60 p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
