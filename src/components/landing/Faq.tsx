"use client";

import { useId, useState } from "react";

const faqs = [
  {
    q: "האם זה מנוי חודשי?",
    a: "לא. הרכישה חד־פעמית בשקלים. אתם שומרים עותק בחשבון Google שלכם.",
  },
  {
    q: "איך אקבל את הקבצים אחרי התשלום?",
    a: "מיד לאחר אישור התשלום תועברו לדף הצלחה עם קישורים. בנוסף יישלח מייל עם אותם קישורים כגיבוי.",
  },
  {
    q: "האם ניתן לקבל החזר כספי?",
    a: "מדובר במוצר דיגיטלי עם גישה מיידית. לכן לא ניתן להחזיר כסף לאחר הרכישה — יש לאשר זאת לפני התשלום.",
  },
  {
    q: "האם צריך ידע באקסל?",
    a: "לא. המבנה מוכן מראש; נדרשת היכולת הבסיסית להזין מספרים ולעבור בין גיליונות.",
  },
];

export function Faq() {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-surface px-4 py-16 sm:px-6" id="faq">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-ink sm:text-3xl">
          שאלות נפוצות
        </h2>
        <p className="mt-4 text-center text-sm text-ink-muted sm:text-base">
          שקיפות מלאה לפני שאתם מחליטים.
        </p>
        <div className="mt-10 space-y-3">
          {faqs.map((item, i) => {
            const expanded = open === i;
            const panelId = `${baseId}-panel-${i}`;
            const buttonId = `${baseId}-btn-${i}`;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-sand-deep bg-sand/40"
              >
                <button
                  type="button"
                  id={buttonId}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-start text-sm font-semibold text-ink sm:text-base"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : i)}
                >
                  {item.q}
                  <span
                    className="text-lg text-accent transition-transform"
                    aria-hidden
                    style={{ transform: expanded ? "rotate(45deg)" : "none" }}
                  >
                    +
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!expanded}
                  className="px-4 pb-4"
                >
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {item.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
