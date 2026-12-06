import type { Order, OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { formatEgyptPhoneDisplay, toWhatsAppPhone } from "@/lib/phone";

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد · New",
  casting: "قيد الصب · Casting",
  shipped: "تم الشحن · Shipped",
  delivered: "تم التسليم · Delivered",
};

function formatOrderDate(date: string): string {
  if (!date) return "—";
  return new Date(date).toLocaleString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Branded WhatsApp text sent to the customer when their order is reserved. */
export function buildOrderReservedMessage(order: Order): string {
  const status = STATUS_LABELS[order.status];
  const payment =
    order.payment === "card" ? "بطاقة بنكية · Card" : "الدفع عند الاستلام · Cash on delivery";

  const itemLines = order.items
    .map((item) => {
      const size = item.variant ? ` (المقاس: ${item.variant})` : "";
      const line = `• ${item.name}${size} × ${item.qty} — ${formatPrice(item.price * item.qty, "ar")}`;
      return item.note ? `${line}\n  _"${item.note}"_` : line;
    })
    .join("\n");

  const totals: string[] = [`💰 *الإجمالي · Total:* ${formatPrice(order.total, "ar")}`];
  if (order.discount > 0) {
    totals.push(`🏷️ *خصم · Discount:* −${formatPrice(order.discount, "ar")}`);
  }
  if (order.delivery > 0) {
    totals.push(`🚚 *توصيل · Delivery:* ${formatPrice(order.delivery, "ar")}`);
  } else {
    totals.push("🚚 *توصيل · Delivery:* مجاني · Free");
  }

  const address = [order.customer.city, order.customer.address]
    .filter(Boolean)
    .join(" · ");

  const lines = [
    "🪔 *جيبسوما · GYPSUMA*",
    "━━━━━━━━━━━━━━━━",
    "",
    `مرحبًا *${order.customer.name}* 👋`,
    "Hello! Your order has been *reserved* with us.",
    "",
    `🧾 *رقم الطلب · Order:* ${order.no}`,
    `📅 *التاريخ · Date:* ${formatOrderDate(order.date)}`,
    `📱 *الهاتف · Phone:* ${formatEgyptPhoneDisplay(order.customer.phone)}`,
    "",
    "📦 *المنتجات · Items:*",
    itemLines,
    "",
    ...totals,
    "",
    `💳 *الدفع · Payment:* ${payment}`,
    `📍 *التوصيل · Delivery:* ${address}`,
  ];

  if (order.customer.notes) {
    lines.push(`📝 *ملاحظات · Notes:* ${order.customer.notes}`);
  }

  if (order.location) {
    lines.push(
      `🗺️ *الموقع · Location:* ${order.location.label || "Pinned on map"}`,
    );
  }

  lines.push(
    "",
    `⏳ *الحالة · Status:* ${status}`,
    "",
    "سيتم التواصل معك قريبًا لتأكيد الطلب وبدء الصب.",
    "We will contact you soon to confirm and start casting your pieces.",
    "",
    "شكرًا لاختيارك جيبسوما ✨",
    "Gypsum & frames · جبس وبراويز",
    "— Gypsuma Team",
  );

  return lines.join("\n");
}

export function buildOrderReservedWhatsAppUrl(order: Order): string | null {
  const phone = toWhatsAppPhone(order.customer.phone);
  if (!phone) return null;

  const message = buildOrderReservedMessage(order);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
