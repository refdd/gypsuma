import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODE,
} from "@/lib/i18n";
import type { CartItem, Product } from "@/lib/types";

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
): CartTotals {
  const subtotal = items.reduce((sum, item) => {
    const product = products.find((p) => p.slug === item.productSlug);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const delivery =
    items.length === 0
      ? 0
      : subtotal - discount >= FREE_DELIVERY_THRESHOLD
        ? 0
        : DELIVERY_FEE;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

export function isValidPromo(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}
