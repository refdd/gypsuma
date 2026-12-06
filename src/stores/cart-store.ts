import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isValidPromo } from "@/lib/cart";
import type { CartItem } from "@/lib/types";

interface CartState {
  items: CartItem[];
  promoApplied: boolean;
  addItem: (
    productSlug: string,
    variantId?: string,
    qty?: number,
    note?: string,
  ) => void;
  incItem: (index: number) => void;
  decItem: (index: number) => void;
  removeItem: (index: number) => void;
  applyPromo: (code: string) => boolean;
  clear: () => void;
}

/**
 * Bump when the persisted shape changes. v1: cart lines reference products by
 * `productSlug` instead of the old DB `productId`. v2: lines carry a
 * `variantId` ("" for products without sizes).
 */
const CART_VERSION = 2;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promoApplied: false,

      addItem: (productSlug, variantId = "", qty = 1, note = "") =>
        set((state) => {
          // Same product, size and note merge into one line.
          const match = (item: CartItem) =>
            item.productSlug === productSlug &&
            item.variantId === variantId &&
            item.note === note;
          const exists = state.items.some(match);
          const items = exists
            ? state.items.map((item) =>
                match(item) ? { ...item, qty: item.qty + qty } : item,
              )
            : [...state.items, { productSlug, variantId, qty, note }];
          return { items };
        }),

      incItem: (index) =>
        set((state) => ({
          items: state.items.map((item, i) =>
            i === index ? { ...item, qty: item.qty + 1 } : item,
          ),
        })),

      decItem: (index) =>
        set((state) => ({
          items: state.items.map((item, i) =>
            i === index ? { ...item, qty: Math.max(1, item.qty - 1) } : item,
          ),
        })),

      removeItem: (index) =>
        set((state) => ({
          items: state.items.filter((_, i) => i !== index),
        })),

      applyPromo: (code) => {
        const ok = isValidPromo(code);
        set({ promoApplied: ok });
        return ok;
      },

      clear: () => set({ items: [], promoApplied: false }),
    }),
    {
      name: "gypsuma-cart",
      skipHydration: true,
      version: CART_VERSION,
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<CartState>;
        // v0 carts stored product ids, which no longer resolve — start fresh.
        if (version < 1) {
          return { ...state, items: [], promoApplied: false } as CartState;
        }
        // v1 → v2: keep the lines; they predate sizes.
        if (version < 2) {
          const items = (state.items ?? []).map((item) => ({
            ...item,
            variantId: item.variantId ?? "",
          }));
          return { ...state, items } as CartState;
        }
        return state as CartState;
      },
    },
  ),
);
