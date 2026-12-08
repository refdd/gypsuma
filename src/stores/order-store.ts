import { create } from "zustand";
import { persist } from "zustand/middleware";

/** What the Google Customer Reviews opt-in needs about a just-placed order. */
export interface ReviewOptIn {
  orderNo: string;
  email: string;
}

/** Orders live in the database; this only remembers the shopper's last order. */
interface OrderState {
  lastOrderNo: string | null;
  setLastOrderNo: (no: string) => void;
  /**
   * Set at checkout, cleared once the opt-in has been shown. Kept in memory
   * only, so the email is never written to localStorage and a refresh of the
   * confirmation page does not ask again.
   */
  reviewOptIn: ReviewOptIn | null;
  setReviewOptIn: (value: ReviewOptIn | null) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      lastOrderNo: null,
      setLastOrderNo: (no) => set({ lastOrderNo: no }),
      reviewOptIn: null,
      setReviewOptIn: (value) => set({ reviewOptIn: value }),
    }),
    {
      name: "gypsuma-last-order",
      skipHydration: true,
      partialize: (state) => ({ lastOrderNo: state.lastOrderNo }),
    },
  ),
);
