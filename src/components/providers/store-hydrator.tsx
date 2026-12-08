"use client";

import { useEffect } from "react";
import type { Lang } from "@/lib/types";
import { useCartStore } from "@/stores/cart-store";
import { useLangStore } from "@/stores/lang-store";
import { useOrderStore } from "@/stores/order-store";

const LANG_STORAGE_KEY = "gypsuma-lang";

/**
 * Persisted stores are created with `skipHydration` so the first client
 * render matches the server HTML; localStorage is read here, after mount.
 * First-time visitors (nothing persisted yet) start in the admin-chosen
 * default language.
 */
export function StoreHydrator({ defaultLang }: { defaultLang: Lang }) {
  useEffect(() => {
    let hasStoredLang = false;
    try {
      hasStoredLang = localStorage.getItem(LANG_STORAGE_KEY) !== null;
    } catch {
      // Storage blocked (private mode etc.) — fall through to the default.
    }
    useLangStore.persist.rehydrate();
    if (!hasStoredLang) useLangStore.getState().setLang(defaultLang);
    useCartStore.persist.rehydrate();
    useOrderStore.persist.rehydrate();
  }, [defaultLang]);

  return null;
}
