import { SITE_URL } from "@/lib/seo";
import type { Lang, Order, StoreSettings } from "@/lib/types";

/**
 * Branded order-confirmation email, styled like the storefront
 * (ivory background, midnight-blue panels, gold accents). Email clients are
 * limited, so everything is tables + inline styles with web-safe fonts.
 */

const STRINGS = {
  en: {
    subject: (no: string) => `Order ${no} received — Gypsuma`,
    preheader: "We have started casting your pieces.",
    tagline: "GYPSUM & FRAMES",
    title: "Order received!",
    greeting: (name: string) => `Dear ${name},`,
    intro:
      "Thank you for your order — we have started casting your pieces. We will call you to confirm delivery details within 24 hours.",
    orderLabel: "Order",
    itemsTitle: "Your pieces",
    qty: "Qty",
    subtotal: "Subtotal",
    discount: "Discount (GYPSUMA10)",
    delivery: "Delivery",
    free: "Free",
    total: "Total",
    deliveryTitle: "Delivery details",
    paymentTitle: "Payment",
    payCod: "Cash on delivery — pay the courier when your order arrives",
    payCard: "Card",
    noteLabel: "Name to cast",
    variantLabel: "Size",
    footerTag: "Handmade gypsum décor and framed wall art from Cairo, delivered across Egypt.",
    footerRights: "© 2026 Gypsuma. All rights reserved.",
  },
  ar: {
    subject: (no: string) => `تم استلام طلبك ${no} — جيبسوما`,
    preheader: "بدأنا في صب قطعك.",
    tagline: "جبس وبراويز",
    title: "تم استلام طلبك!",
    greeting: (name: string) => `عزيزنا ${name}،`,
    intro:
      "شكرًا لطلبك — بدأنا في صب قطعك. سنتصل بك لتأكيد تفاصيل التوصيل خلال ٢٤ ساعة.",
    orderLabel: "طلب رقم",
    itemsTitle: "قطعك",
    qty: "الكمية",
    subtotal: "المجموع الفرعي",
    discount: "الخصم (GYPSUMA10)",
    delivery: "التوصيل",
    free: "مجاني",
    total: "الإجمالي",
    deliveryTitle: "تفاصيل التوصيل",
    paymentTitle: "الدفع",
    payCod: "الدفع عند الاستلام — ادفع للمندوب عند وصول طلبك",
    payCard: "بطاقة بنكية",
    noteLabel: "الاسم المطلوب",
    variantLabel: "المقاس",
    footerTag: "ديكور جبس يدوي وبراويز من القاهرة، يُوصَّل لكل مصر.",
    footerRights: "© ٢٠٢٦ جيبسوما. جميع الحقوق محفوظة.",
  },
} as const;

const SERIF = `Georgia, 'Times New Roman', serif`;
const SANS = `Helvetica, Arial, 'Segoe UI', Tahoma, sans-serif`;

function money(value: number, lang: Lang): string {
  const amount = value.toLocaleString("en-US");
  return lang === "en" ? `${amount} EGP` : `${amount} ج.م`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function orderConfirmationSubject(order: Order, lang: Lang): string {
  return STRINGS[lang].subject(order.no);
}

export function orderConfirmationHtml(
  order: Order,
  lang: Lang,
  contact: StoreSettings["contact"],
): string {
  const contactLine = [contact.phone, contact.email]
    .filter(Boolean)
    .join(" · ");
  const s = STRINGS[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const align = lang === "ar" ? "right" : "left";
  const alignEnd = lang === "ar" ? "left" : "right";

  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #E6DFD0;font:14px ${SANS};color:#242E52;text-align:${align};">
          ${escapeHtml(item.name)}
          <span style="color:#8590AA;">&nbsp;×&nbsp;${item.qty}</span>
          ${
            item.variant
              ? `<br><span style="font-size:12px;color:#4A5578;">${s.variantLabel}: ${escapeHtml(item.variant)}</span>`
              : ""
          }
          ${
            item.note
              ? `<br><span style="font-size:12px;color:#D5AD58;">${s.noteLabel}: &ldquo;${escapeHtml(item.note)}&rdquo;</span>`
              : ""
          }
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #E6DFD0;font:600 14px ${SANS};color:#242E52;text-align:${alignEnd};white-space:nowrap;">
          ${money(item.price * item.qty, lang)}
        </td>
      </tr>`,
    )
    .join("");

  const totalRow = (
    label: string,
    value: string,
    options: { strong?: boolean; color?: string } = {},
  ) => `
    <tr>
      <td style="padding:5px 0;font:${options.strong ? "600 16px" : "14px"} ${SANS};color:${options.color ?? (options.strong ? "#242E52" : "#4A5578")};text-align:${align};">${label}</td>
      <td style="padding:5px 0;font:${options.strong ? "600 16px" : "14px"} ${SANS};color:${options.color ?? (options.strong ? "#242E52" : "#4A5578")};text-align:${alignEnd};white-space:nowrap;">${value}</td>
    </tr>`;

  const addressLines = [
    escapeHtml(order.customer.name),
    escapeHtml(order.customer.phone),
    escapeHtml([order.customer.city, order.customer.address].filter(Boolean).join(" · ")),
    order.customer.notes ? escapeHtml(order.customer.notes) : "",
    order.location?.label
      ? `<a href="https://www.google.com/maps?q=${order.location.lat},${order.location.lng}" style="color:#D5AD58;text-decoration:none;">📍 ${escapeHtml(order.location.label)}</a>`
      : "",
  ]
    .filter(Boolean)
    .join("<br>");

  return `<!DOCTYPE html>
<html dir="${dir}" lang="${lang}">
<body style="margin:0;padding:0;background:#FAF7F0;">
  <div style="display:none;max-height:0;overflow:hidden;">${s.preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F0;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- header -->
        <tr><td style="background:#242E52;border-radius:22px 22px 0 0;padding:34px 40px;text-align:center;">
          <!-- alt text is styled so the brand still reads if images are blocked -->
          <img src="${SITE_URL}/images/logo-without-background-light.png" alt="GYPSUMA" width="216" height="72" style="display:block;margin:0 auto;width:216px;height:auto;border:0;font:700 26px ${SERIF};letter-spacing:8px;color:#FAF7F0;">
          <div style="font:11px ${SANS};letter-spacing:4px;color:#8590AA;margin-top:6px;">${s.tagline}</div>
        </td></tr>
        <tr><td style="height:4px;background:#D5AD58;"></td></tr>

        <!-- body card -->
        <tr><td style="background:#FFFDF9;padding:40px;border:1px solid #E6DFD0;border-top:0;" dir="${dir}">
          <div style="font:600 30px ${SERIF};color:#242E52;text-align:${align};">${s.title}</div>
          <div style="margin-top:10px;text-align:${align};">
            <span style="display:inline-block;background:#F2EBDC;border-radius:999px;padding:7px 18px;font:600 13px ${SANS};letter-spacing:1px;color:#A97F2C;">${s.orderLabel} ${order.no}</span>
          </div>
          <p style="font:15px/1.7 ${SANS};color:#4A5578;margin:22px 0 0;text-align:${align};">${s.greeting(escapeHtml(order.customer.name))}</p>
          <p style="font:15px/1.7 ${SANS};color:#4A5578;margin:8px 0 0;text-align:${align};">${s.intro}</p>

          <!-- items -->
          <div style="font:600 19px ${SERIF};color:#242E52;margin:32px 0 4px;text-align:${align};">${s.itemsTitle}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>

          <!-- totals -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
            ${totalRow(s.subtotal, money(order.subtotal, lang))}
            ${order.discount > 0 ? totalRow(s.discount, `−${money(order.discount, lang)}`, { color: "#A97F2C" }) : ""}
            ${totalRow(s.delivery, order.delivery === 0 ? s.free : money(order.delivery, lang))}
            <tr><td colspan="2" style="border-top:1px solid #DDD4C2;padding-top:10px;"></td></tr>
            ${totalRow(s.total, money(order.total, lang), { strong: true })}
          </table>

          <!-- delivery + payment -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;background:#FAF7F0;border:1px solid #E6DFD0;border-radius:16px;">
            <tr><td style="padding:22px 26px;" dir="${dir}">
              <div style="font:600 15px ${SERIF};color:#242E52;text-align:${align};">${s.deliveryTitle}</div>
              <div style="font:14px/1.8 ${SANS};color:#4A5578;margin-top:6px;text-align:${align};">${addressLines}</div>
              <div style="font:600 15px ${SERIF};color:#242E52;margin-top:18px;text-align:${align};">${s.paymentTitle}</div>
              <div style="font:14px/1.7 ${SANS};color:#4A5578;margin-top:4px;text-align:${align};">${order.payment === "card" ? s.payCard : s.payCod}</div>
            </td></tr>
          </table>
        </td></tr>

        <!-- footer -->
        <tr><td style="background:#242E52;border-radius:0 0 22px 22px;padding:28px 40px;text-align:center;">
          <div style="font:13px/1.7 ${SANS};color:#E0CFA8;">${s.footerTag}</div>
          <div style="font:13px ${SANS};color:#99A2B8;margin-top:10px;" dir="ltr">${contactLine}</div>
          <div style="font:12px ${SANS};color:#99A2B8;margin-top:14px;">${s.footerRights}</div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
