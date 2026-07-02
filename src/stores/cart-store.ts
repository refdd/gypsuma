import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isValidPromo } from "@/lib/cart";
import type { CartItem } from "@/lib/types";

interface CartState {
  items: CartItem[];
  promoApplied: boolean;
  addItem: (productId: string, qty?: number, note?: string) => void;
  incItem: (index: number) => void;
  decItem: (index: number) => void;
  removeItem: (index: number) => void;
  applyPromo: (code: string) => boolean;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promoApplied: false,

      addItem: (productId, qty = 1, note = "") =>
        set((state) => {
          const items = [...state.items];
          const existing = items.find(
            (item) => item.productId === productId && item.note === note,
          );
          if (existing) existing.qty += qty;
          else items.push({ productId, qty, note });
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
    { name: "gypsuma-cart", skipHydration: true },
  ),
);
