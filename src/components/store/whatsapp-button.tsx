"use client";

import { WhatsappIcon } from "@/components/store/whatsapp-icon";
import { useDictionary } from "@/hooks/use-dictionary";
import { useSettings } from "@/hooks/use-settings";
import { whatsappHref } from "@/lib/settings";

/**
 * Floating WhatsApp chat button, shown on every storefront page. Uses the
 * number from the admin settings and hides itself when none is set.
 */
export function WhatsappButton() {
  const { t } = useDictionary();
  const href = whatsappHref(useSettings());
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.ctaWhats}
      title={t.ctaWhats}
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] end-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-6px_rgba(36,46,82,0.45)] transition-colors hover:bg-[#1DA851] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <WhatsappIcon size={30} />
    </a>
  );
}
