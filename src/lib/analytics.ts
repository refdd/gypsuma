import type { Order, Product, ProductVariant } from "@/lib/types";

/**
 * GA4-style ecommerce events pushed to GTM's `window.dataLayer`. GTM maps them
 * to Meta Pixel tags, so no pixel code lives in the site itself. Payloads carry
 * product and order totals only — never customer details.
 */

/** Every price in the catalog and every order is in Egyptian pounds. */
export const CURRENCY = "EGP";

export interface EcommerceItem {
  /** Product slug — matches the content ids the ViewContent tag sends. */
  item_id: string;
  item_name: string;
  /** Size/option label, when the product has sizes. */
  item_variant?: string;
  price: number;
  quantity: number;
}

interface Ecommerce {
  currency: string;
  value: number;
  items: EcommerceItem[];
  transaction_id?: string;
  shipping?: number;
  tax?: number;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function pushEcommerce(event: string, ecommerce: Ecommerce) {
  if (typeof window === "undefined") return;
  // Reuse GTM's array — replacing it would detach GTM from later pushes.
  window.dataLayer = window.dataLayer || [];
  // Clear the previous event's ecommerce object so fields don't merge across events.
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ecommerce });
}

function itemFromProduct(
  product: Product,
  quantity: number,
  variant?: ProductVariant,
): EcommerceItem {
  return {
    item_id: product.slug,
    item_name: product.name.en,
    ...(variant ? { item_variant: variant.label.en } : {}),
    price: variant?.price ?? product.price,
    quantity,
  };
}

function sumItems(items: EcommerceItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function trackAddToCart(
  product: Product,
  quantity: number,
  variant?: ProductVariant,
) {
  const items = [itemFromProduct(product, quantity, variant)];
  pushEcommerce("add_to_cart", {
    currency: CURRENCY,
    value: sumItems(items),
    items,
  });
}

/** `value` is the item subtotal after discount, excluding delivery. */
export function trackBeginCheckout(
  lines: { product: Product; qty: number; variant?: ProductVariant }[],
  discount: number,
) {
  const items = lines.map((line) =>
    itemFromProduct(line.product, line.qty, line.variant),
  );
  pushEcommerce("begin_checkout", {
    currency: CURRENCY,
    value: sumItems(items) - discount,
    items,
  });
}

const SENT_PURCHASES_KEY = "gypsuma-tracked-purchases";

function readSentPurchases(): string[] {
  try {
    const raw = localStorage.getItem(SENT_PURCHASES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * Sends `purchase` for a server-confirmed order, at most once per order
 * number in this browser. Figures come from the saved order, not the cart.
 */
export function trackPurchase(order: Order) {
  const sent = readSentPurchases();
  if (sent.includes(order.no)) return;

  const items: EcommerceItem[] = order.items.map((item) => ({
    item_id: item.productSlug,
    item_name: item.name,
    ...(item.variant ? { item_variant: item.variant } : {}),
    price: item.price,
    quantity: item.qty,
  }));
  pushEcommerce("purchase", {
    transaction_id: order.no,
    currency: CURRENCY,
    value: order.subtotal - order.discount,
    shipping: order.delivery,
    // Prices are tax-inclusive; the store charges no separate tax.
    tax: 0,
    items,
  });

  try {
    localStorage.setItem(
      SENT_PURCHASES_KEY,
      JSON.stringify([...sent, order.no].slice(-20)),
    );
  } catch {
    // Storage blocked — the event still fired once, from the submit handler.
  }
}
