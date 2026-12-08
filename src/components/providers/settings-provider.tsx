"use client";

import { useEffect } from "react";
import { SWRConfig } from "swr";
import { SETTINGS_KEY, useSettings } from "@/hooks/use-settings";
import { resolveLang } from "@/lib/settings";
import type { StoreSettings } from "@/lib/types";
import { useLangStore } from "@/stores/lang-store";

/**
 * Keeps the visitor's language inside the enabled set: if the admin disables
 * the language a returning visitor had chosen, they are moved to the default.
 */
function LanguageGuard() {
  const settings = useSettings();
  const lang = useLangStore((state) => state.lang);
  const setLang = useLangStore((state) => state.setLang);

  useEffect(() => {
    const allowed = resolveLang(lang, settings);
    if (allowed !== lang) setLang(allowed);
  }, [lang, settings, setLang]);

  return null;
}

interface SettingsProviderProps {
  /** Settings read on the server for this request. */
  initial: StoreSettings;
  children: React.ReactNode;
}

/** Seeds SWR with the server-read settings so no client renders defaults first. */
export function SettingsProvider({ initial, children }: SettingsProviderProps) {
  return (
    <SWRConfig value={{ fallback: { [SETTINGS_KEY]: initial } }}>
      <LanguageGuard />
      {children}
    </SWRConfig>
  );
}
