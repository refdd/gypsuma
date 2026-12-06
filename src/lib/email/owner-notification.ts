import { SITE_URL } from "@/lib/seo";
import type { Order } from "@/lib/types";

/**
 * Plain, scannable "new order" alert sent to the store owner on every order.
 * Unlike the customer email this is not branded: the goal is to read the
 * customer details and items at a glance on a phone.
 */

const SANS = `Helvetica, Arial, 'Segoe UI', Tahoma, sans-serif`;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(value: number): string {
  return `${value.toLocaleString("en-US")} EGP`;
}

export function ownerNotificationSubject(order: Order): string {
  return `New order ${order.no} — ${money(order.total)} — ${order.customer.name}`;
}

export function ownerNotificationHtml(order: Order): string {
  const c = order.customer;
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:6px 12px 6px 0;font:600 14px ${SANS};color:#4A5578;white-space:nowrap;vertical-align:top;">${label}</td>
      <td style="padding:6px 0;font:14px ${SANS};color:#242E52;vertical-align:top;">${value}</td>
    </tr>`;

  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #E6DFD0;font:14px ${SANS};color:#242E52;">
          ${escapeHtml(item.name)} <span style="color:#8590AA;">× ${item.qty}</span>
          ${item.variant ? `<br><span style="font-size:12px;color:#4A5578;">Size: ${escapeHtml(item.variant)}</span>` : ""}
          ${item.note ? `<br><span style="font-size:12px;color:#A97F2C;">Name to cast: &ldquo;${escapeHtml(item.note)}&rdquo;</span>` : ""}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #E6DFD0;font:600 14px ${SANS};color:#242E52;text-align:right;white-space:nowrap;">
          ${money(item.price * item.qty)}
        </td>
      </tr>`,
    )
    .join("");

  const phoneDigits = c.phone.replace(/\D/g, "");
  const whatsappLink = `https://wa.me/${phoneDigits}`;
  const mapLink = order.location
    ? `https://www.google.com/maps?q=${order.location.lat},${order.location.lng}`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px 12px;background:#FAF7F0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFDF9;border:1px solid #E6DFD0;border-radius:16px;">
    <tr><td style="padding:28px 32px;">
      <div style="font:700 22px ${SANS};color:#242E52;">New order ${escapeHtml(order.no)}</div>
      <div style="font:13px ${SANS};color:#8590AA;margin-top:4px;">${escapeHtml(new Date(order.date).toLocaleString("en-GB", { timeZone: "Africa/Cairo" }))} (Cairo time)</div>

      <div style="font:600 16px ${SANS};color:#242E52;margin:24px 0 8px;">Customer</div>
      <table role="presentation" cellpadding="0" cellspacing="0">
        ${row("Name", escapeHtml(c.name))}
        ${row("Phone", `<a href="tel:${escapeHtml(c.phone)}" style="color:#242E52;">${escapeHtml(c.phone)}</a> &nbsp;·&nbsp; <a href="${whatsappLink}" style="color:#A97F2C;">WhatsApp</a>`)}
        ${c.email ? row("Email", `<a href="mailto:${escapeHtml(c.email)}" style="color:#242E52;">${escapeHtml(c.email)}</a>`) : ""}
        ${row("City", escapeHtml(c.city))}
        ${row("Address", escapeHtml(c.address))}
        ${order.location?.label ? row("Map pin", `<a href="${mapLink}" style="color:#A97F2C;">${escapeHtml(order.location.label)}</a>`) : ""}
        ${c.notes ? row("Notes", escapeHtml(c.notes)) : ""}
        ${row("Payment", order.payment === "cod" ? "Cash on delivery" : "Card")}
      </table>

      <div style="font:600 16px ${SANS};color:#242E52;margin:24px 0 4px;">Items</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
        ${row("Subtotal", money(order.subtotal))}
        ${order.discount > 0 ? row("Discount", `−${money(order.discount)}`) : ""}
        ${row("Delivery", order.delivery === 0 ? "Free" : money(order.delivery))}
        ${row("<span style=\"font-size:16px;\">Total</span>", `<strong style="font-size:16px;">${money(order.total)}</strong>`)}
      </table>

      <div style="margin-top:28px;">
        <a href="${SITE_URL}/admin/orders" style="display:inline-block;background:#242E52;color:#FAF7F0;font:600 14px ${SANS};padding:12px 22px;border-radius:999px;text-decoration:none;">Open in admin</a>
      </div>
    </td></tr>
  </table>
</body>
</html>`;
}
