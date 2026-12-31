import { computeCartTotals, lineAvailable, lineVariant } from "@/lib/cart";
import { PROMO_CODE, type Dictionary } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import type {
  CartItem,
  Lang,
  Product,
  StoreSettings,
  WhatsappClickSource,
} from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface WhatsappOrderInput {
  items: CartItem[];
  products: Product[];
  promoApplied: boolean;
  settings: StoreSettings;
  lang: Lang;
  t: Dictionary;
}

/**
 * The message a shopper sends to order over WhatsApp: every piece with its
 * size, note, quantity, price and link, then the totals. Returns "" when no
 * line can be ordered; lines no longer sold are left out.
 */
export function buildWhatsappOrderMessage({
  items,
  products,
  promoApplied,
  settings,
  lang,
  t,
}: WhatsappOrderInput): string {
  const lines = items.flatMap((item) => {
    const product = lineAvailable(products, item);
    if (!product) return [];
    const variant = lineVariant(product, item.variantId);
    return [{ item, product, variant, price: variant?.price ?? product.price }];
  });
  if (lines.length === 0) return "";

  const price = (value: number) => formatPrice(value, lang);
  const totals = computeCartTotals(items, products, promoApplied, settings);

  const blocks = lines.map(({ item, product, variant, price: unit }, i) =>
    [
      `*${i + 1}. ${product.name[lang]}*`,
      variant && `${t.variantLabel}: ${variant.label[lang]}`,
      item.note && `${t.waOrderNote}: ${item.note}`,
      `${t.waOrderQty}: ${item.qty} × ${price(unit)} = ${price(unit * item.qty)}`,
      `${SITE_URL}/product/${product.slug}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const delivery = !settings.delivery.enabled
    ? t.deliveryClosedShort
    : totals.delivery === 0
      ? t.deliveryFreeWord
      : price(totals.delivery);
  const summary = [
    `${t.subtotal}: ${price(totals.subtotal)}`,
    totals.discount > 0 &&
      `${t.waOrderDiscount} (${PROMO_CODE}): -${price(totals.discount)}`,
    `${t.delivery}: ${delivery}`,
    `*${t.total}: ${price(totals.total)}*`,
  ]
    .filter(Boolean)
    .join("\n");

  return [t.waOrderIntro, ...blocks, "──────────", summary].join("\n\n");
}

const VISITOR_KEY = "gypsuma-visitor";

/** `crypto.randomUUID` is missing on plain-http pages, so build a v4 id. */
function newVisitorId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function getVisitorId(): string {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved) return saved;
    const id = newVisitorId();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return newVisitorId(); // Storage blocked — still count the click.
  }
}

/** Counts the click for the admin dashboard; never delays opening WhatsApp. */
export function recordWhatsappOrderClick(source: WhatsappClickSource) {
  fetch("/api/whatsapp-clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, visitorId: getVisitorId() }),
    // Survives the page being left for the WhatsApp app.
    keepalive: true,
  }).catch(() => {});
}
