"use client";

import useSWR from "swr";
import { SETTINGS_KEY } from "@/hooks/use-settings";
import { fetcher } from "@/lib/api-client";
import type { StoreSettings } from "@/lib/types";
import { SettingsForm } from "./settings-form";

export function SettingsContent() {
  // Read straight from the API (not the layout fallback) so the form always
  // starts from what is actually saved.
  const { data, error, isLoading } = useSWR<StoreSettings>(
    SETTINGS_KEY,
    fetcher,
    { revalidateOnFocus: false },
  );

  return (
    <main className="max-w-[900px]">
      <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
        Store settings
      </h1>
      <p className="mt-1.5 text-[14.5px] text-stone">
        Delivery, contact details, social links and storefront languages.
        Changes apply to the website immediately.
      </p>

      {isLoading && <div className="mt-8 text-stone">Loading…</div>}
      {error && (
        <div className="mt-8 rounded-2xl border border-line bg-paper p-5 text-rust">
          Could not load settings. Refresh the page to try again.
        </div>
      )}
      {data && <SettingsForm key={JSON.stringify(data)} settings={data} />}
    </main>
  );
}
