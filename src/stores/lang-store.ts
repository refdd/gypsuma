import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Lang } from "@/lib/types";

interface LangState {
  lang: Lang;
  toggleLang: () => void;
  setLang: (lang: Lang) => void;
}

export const useLangStore = create<LangState>()(
  persist(
    (set) => ({
      lang: "en",
      toggleLang: () =>
        set((state) => ({ lang: state.lang === "en" ? "ar" : "en" })),
      setLang: (lang) => set({ lang }),
    }),
    { name: "kadous-lang", skipHydration: true },
  ),
);
