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
      lang: "ar",
      toggleLang: () =>
        set((state) => ({ lang: state.lang === "en" ? "ar" : "en" })),
      setLang: (lang) => set({ lang }),
    }),
    { name: "gypsuma-lang", skipHydration: true },
  ),
);
