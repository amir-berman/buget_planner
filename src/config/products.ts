export type ProductKind = "individual" | "bundle";

/** Catalog entry: link id + label. Live URLs come from env (see config/template-urls.ts). */
export type TemplateLink = {
  id: string;
  label: string;
};

export type Product = {
  id: string;
  kind: ProductKind;
  name: string;
  tagline: string;
  description: string;
  bullets: string[];
  priceIls: number;
  /** When set, shown next to price for bundles */
  compareAtIls?: number;
  badge?: string;
  highlight?: boolean;
  /** Shown on success page; hrefs resolved server-side from DELIVERY_URL_* env vars */
  templateLinks: TemplateLink[];
};

const productIds = ["family-monthly", "annual-goals", "complete-bundle"] as const;

export type ProductId = (typeof productIds)[number];

export function isValidProductId(id: string): id is ProductId {
  return productIds.includes(id as ProductId);
}

export const products: Product[] = [
  {
    id: "family-monthly",
    kind: "individual",
    name: "גיליון חודשי למשפחה",
    tagline: "מעקב הוצאות והכנסות בקצב שבועי",
    description:
      "תבנית ממוקדת לניהול חודשי: קטגוריות מוכנות, גרפים פשוטים ויעדי חיסכון.",
    bullets: [
      "התאמה מהירה למשק הבית",
      "סיכומים אוטומטיים לפי קטגוריה",
      "מבנה נקי ללא נוסחאות מסובכות",
    ],
    priceIls: 29,
    templateLinks: [
      {
        id: "family-monthly",
        label: "פתיחת הגיליון החודשי",
      },
    ],
  },
  {
    id: "annual-goals",
    kind: "individual",
    name: "גיליון שנתי ויעדים",
    tagline: "תכנון שנתי, חיסכון והשקעות קטנות",
    description:
      "מפת דרכים לשנה קדימה עם מעקב יעדים, רזרבה והפרדה בין הוצאות קבועות למשתנות.",
    bullets: [
      "מבט על 12 חודשים במקום אחד",
      "מדדי ביצוע ברורים לכל רבעון",
      "התאמה לזוגות ולמשפחות עם ילדים",
    ],
    priceIls: 39,
    templateLinks: [
      {
        id: "annual-goals",
        label: "פתיחת הגיליון השנתי",
      },
    ],
  },
  {
    id: "complete-bundle",
    kind: "bundle",
    name: "חבילה מלאה — חודש + שנה",
    tagline: "כל מה שצריך כדי לשלוט בתקציב",
    description:
      "שילוב שני הגיליונות עם חיבור לוגי בין חודש לשנה, כולל מדריך קצר בתוך הקובץ.",
    bullets: [
      "חיסכון משמעותי לעומת רכישה נפרדת",
      "תמיכה בעקביות בין מעקב חודשי לתכנון שנתי",
      "מומלץ לרוב המשפחות שמתחילות מסלול תכנון",
    ],
    priceIls: 59,
    compareAtIls: 68,
    badge: "הכי משתלם",
    highlight: true,
    templateLinks: [
      {
        id: "family-monthly",
        label: "גיליון חודשי",
      },
      {
        id: "annual-goals",
        label: "גיליון שנתי",
      },
    ],
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function formatIls(amount: number): string {
  return new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 0,
  }).format(amount);
}
