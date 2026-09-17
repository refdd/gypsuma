"use client";

import { SWRConfig } from "swr";

/**
 * Seeds SWR keys with server-loaded data so the first render (including the
 * server HTML) already contains the content. Nested inside the root
 * SettingsProvider; SWR merges the fallbacks.
 */
export function SwrFallback({
  fallback,
  children,
}: {
  fallback: Record<string, unknown>;
  children: React.ReactNode;
}) {
  return <SWRConfig value={{ fallback }}>{children}</SWRConfig>;
}
