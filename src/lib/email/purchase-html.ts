import "server-only";
import type { DeliveryTemplateLink } from "@/config/delivery";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildPurchaseEmailContent(input: {
  productName: string;
  orderRef: string;
  templateLinks: DeliveryTemplateLink[];
  supportEmail: string;
}): { subject: string; html: string; text: string } {
  const subject = `תודה על הרכישה — ${input.productName}`;

  const linksHtml = input.templateLinks
    .map(
      (l) =>
        `<p style="margin:12px 0;"><a href="${esc(l.href)}" style="display:inline-block;padding:12px 20px;background:#0f172a;color:#fff;text-decoration:none;border-radius:9999px;font-weight:600;">${esc(l.label)}</a></p>`,
    )
    .join("");

  const linksText = input.templateLinks
    .map((l) => `- ${l.label}: ${l.href}`)
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="format-detection" content="telephone=no" />
</head>
<body style="font-family:Arial,Helvetica,'Segoe UI',sans-serif;background:#f8f6f1;color:#0f172a;line-height:1.65;padding:24px;margin:0;" dir="rtl">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" dir="rtl"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:28px;border:1px solid #ebe6dc;" dir="rtl">
      <tr><td align="right" style="text-align:right;direction:rtl;">
        <h1 style="font-size:20px;margin:0 0 16px;">תודה על הרכישה</h1>
        <p style="margin:0 0 12px;">שמחים שהצטרפתם — להלן מה שנרכש וקישורי הגישה לתבניות Google Sheets.</p>
        <p style="margin:0 0 8px;"><strong>מה נרכש:</strong> ${esc(input.productName)}</p>
        <p style="margin:0 0 20px;font-size:13px;color:#64748b;"><strong>מספר הזמנה:</strong> ${esc(input.orderRef)}</p>
        <h2 style="font-size:16px;margin:24px 0 8px;">גישה לתבניות</h2>
        ${linksHtml}
        <h2 style="font-size:16px;margin:24px 0 8px;">איך לפתוח עותק משלכם</h2>
        <p style="margin:0 0 16px;font-size:14px;">לאחר הלחיצה על הקישור, בחרו בקובץ → בצע עותק (או Make a copy) כדי לשמור עותק אישי ב-Google Drive.</p>
        <p style="margin:0;font-size:14px;">לשאלות או תמיכה: <a href="mailto:${esc(input.supportEmail)}">${esc(input.supportEmail)}</a></p>
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  const text = [
    "תודה על הרכישה",
    "",
    `מה נרכש: ${input.productName}`,
    `מספר הזמנה: ${input.orderRef}`,
    "",
    "גישה לתבניות:",
    linksText,
    "",
    "איך לפתוח עותק: לאחר פתיחת הקישור, בחרו בקובץ → בצע עותק לשמירה ב-Drive.",
    "",
    `תמיכה: ${input.supportEmail}`,
  ].join("\n");

  return { subject, html, text };
}
