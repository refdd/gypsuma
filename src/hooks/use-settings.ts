"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { StoreSettings } from "@/lib/types";

export const SETTINGS_KEY = "/api/settings";

/**
 * Store settings for client components. The root layout seeds SWR with the
 * server-read row (see SettingsProvider), so this is populated on first
 * render and falls back to the shipped defaults only if that failed.
 */
export function useSettings(): StoreSettings {
  const { data } = useSWR<StoreSettings>(SETTINGS_KEY, fetcher, {
    fallbackData: DEFAULT_SETTINGS,
    revalidateOnFocus: false,
  });
  return data ?? DEFAULT_SETTINGS;
}
