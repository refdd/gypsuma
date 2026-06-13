"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useLangStore } from "@/stores/lang-store";
import { useOrderStore } from "@/stores/order-store";

/**
 * Persisted stores are created with `skipHydration` so the first client
 * render matches the server HTML; localStorage is read here, after mount.
 */
export function StoreHydrator() {
  useEffect(() => {
    useLangStore.persist.rehydrate();
    useCartStore.persist.rehydrate();
    useOrderStore.persist.rehydrate();
  }, []);

  return null;
}
