import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isValidPromo } from "@/lib/cart";
import type { CartItem } from "@/lib/types";

interface CartState {
  items: CartItem[];
  promoApplied: boolean;
  addItem: (productSlug: string, qty?: number, note?: string) => void;
  incItem: (index: number) => void;
  decItem: (index: number) => void;
  removeItem: (index: number) => void;
  applyPromo: (code: string) => boolean;
  clear: () => void;
}

/**
 * Bump when the persisted shape changes. v1: cart lines reference products by
 * `productSlug` instead of the old DB `productId`.
 */
const CART_VERSION = 1;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promoApplied: false,

      addItem: (productSlug, qty = 1, note = "") =>
        set((state) => {
          const items = [...state.items];
          const existing = items.find(
            (item) => item.productSlug === productSlug && item.note === note,
          );
          if (existing) existing.qty += qty;
          else items.push({ productSlug, qty, note });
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
      // Older carts stored product ids, which no longer resolve — start fresh.
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<CartState>;
        if (version < CART_VERSION) {
          return { ...state, items: [], promoApplied: false } as CartState;
        }
        return state as CartState;
      },
    },
  ),
);
