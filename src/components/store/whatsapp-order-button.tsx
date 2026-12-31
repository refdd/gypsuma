"use client";

import { WhatsappIcon } from "@/components/store/whatsapp-icon";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { whatsappHref } from "@/lib/settings";
import type { CartItem, WhatsappClickSource } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  buildWhatsappOrderMessage,
  recordWhatsappOrderClick,
} from "@/lib/whatsapp-order";

interface WhatsappOrderButtonProps {
  items: CartItem[];
  source: WhatsappClickSource;
  promoApplied?: boolean;
  /** Return false to stop the order, e.g. while a size must be picked. */
  onBeforeOrder?: () => boolean;
  className?: string;
}

/**
 * Opens WhatsApp with the order written out, ready to send. Hidden unless the
 * admin switched WhatsApp ordering on and a store number is set.
 */
export function WhatsappOrderButton({
  items,
  source,
  promoApplied = false,
  onBeforeOrder,
  className,
}: WhatsappOrderButtonProps) {
  const { lang, t } = useDictionary();
  const settings = useSettings();
  const products = useAllProducts();

  const message = buildWhatsappOrderMessage({
    items,
    products,
    promoApplied,
    settings,
    lang,
    t,
  });
  const href = whatsappHref(settings, message);
  // With `onBeforeOrder` the button stays visible so it can explain itself.
  if (!settings.ordering.whatsapp || !href || (!message && !onBeforeOrder)) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (onBeforeOrder && !onBeforeOrder()) {
          e.preventDefault();
          return;
        }
        recordWhatsappOrderClick(source);
      }}
      className={cn(
        buttonVariants({ variant: "primary", size: "xl" }),
        "bg-[#25D366] text-ink hover:bg-[#1DA851]",
        className,
      )}
    >
      <WhatsappIcon size={20} />
      {t.waOrderBtn}
    </a>
  );
}
