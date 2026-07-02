import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Orders live in the database; this only remembers the shopper's last order. */
interface OrderState {
  lastOrderNo: string | null;
  setLastOrderNo: (no: string) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      lastOrderNo: null,
      setLastOrderNo: (no) => set({ lastOrderNo: no }),
    }),
    { name: "gypsuma-last-order", skipHydration: true },
  ),
);
