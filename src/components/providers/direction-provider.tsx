"use client";

import { useEffect } from "react";
import { useDictionary } from "@/hooks/use-dictionary";

/** Applies the current language and writing direction to the document. */
export function DirectionProvider({ children }: { children: React.ReactNode }) {
  const { lang, dir } = useDictionary();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return (
    <div dir={dir} className="flex min-h-screen flex-1 flex-col">
      {children}
    </div>
  );
}
