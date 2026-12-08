import { PROMO_CODE } from "@/lib/i18n";
import { deliveryFor } from "@/lib/settings";
import type {
  CartItem,
  Product,
  ProductVariant,
  StoreSettings,
} from "@/lib/types";

/**
 * The variant a cart line refers to. Products with sizes need a valid one;
 * a line whose size was deleted since resolves to null (unavailable).
 */
export function lineVariant(
  product: Product,
  variantId: string,
): ProductVariant | null | undefined {
  if (product.variants.length === 0) return undefined; // no sizes: fine
  return product.variants.find((v) => v.id === variantId) ?? null;
}

/** Unit price for a cart line, or null if its size no longer exists. */
export function linePrice(product: Product, variantId: string): number | null {
  const variant = lineVariant(product, variantId);
  if (variant === null) return null;
  return variant ? variant.price : product.price;
}

/** Whether every cart line still maps to an orderable product + size. */
export function lineAvailable(
  products: Product[],
  item: CartItem,
): Product | null {
  const product = products.find((p) => p.slug === item.productSlug);
  if (!product) return null;
  return linePrice(product, item.variantId) === null ? null : product;
}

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
    const product = lineAvailable(products, item);
    const price = product ? linePrice(product, item.variantId) : null;
    return sum + (price ?? 0) * item.qty;
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const delivery =
    items.length === 0 ? 0 : deliveryFor(subtotal - discount, settings);
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

export function isValidPromo(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}
