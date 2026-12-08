"use client";

import { DICTIONARIES, type Dictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { useLangStore } from "@/stores/lang-store";

export interface DictionaryContext {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Dictionary;
}

export function useDictionary(): DictionaryContext {
  const lang = useLangStore((state) => state.lang);
  return { lang, dir: lang === "ar" ? "rtl" : "ltr", t: DICTIONARIES[lang] };
}
