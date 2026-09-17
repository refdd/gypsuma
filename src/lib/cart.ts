import { PROMO_CODE } from "@/lib/i18n";
import { deliveryFor } from "@/lib/settings";
import type { CartItem, Product, StoreSettings } from "@/lib/types";

export interface CartTotals {
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
}

export function computeCartTotals(
  items: CartItem[],
  products: Product[],
  promoApplied: boolean,
  settings: StoreSettings,
): CartTotals {
  const subtotal = items.reduce((sum, item) => {
    const product = products.find((p) => p.slug === item.productSlug);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const delivery =
    items.length === 0 ? 0 : deliveryFor(subtotal - discount, settings);
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

export function isValidPromo(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}
