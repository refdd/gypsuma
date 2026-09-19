"use client";

import { useSyncExternalStore } from "react";
import {
  FacebookIcon,
  FacebookShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  XIcon,
  XShareButton,
} from "react-share";
import { useDictionary } from "@/hooks/use-dictionary";
import { SITE_URL } from "@/lib/seo";
import { useToastStore } from "@/stores/toast-store";

interface ProductShareProps {
  /** Product slug — the canonical path shared. */
  slug: string;
  /** Product name in the current language, used in the share text. */
  name: string;
}

const subscribeNoop = () => () => {};

/**
 * Whether the browser exposes the native share sheet (mostly phones). Read
 * through `useSyncExternalStore` so the server renders `false` and the client
 * corrects it without a hydration mismatch.
 */
function useNativeShare(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => typeof navigator !== "undefined" && "share" in navigator,
    () => false,
  );
}

const ICON_SIZE = 38;

/** Shared look for every button in the row. */
const buttonClass =
  "flex h-[38px] w-[38px] items-center justify-center overflow-hidden rounded-full ring-1 ring-line transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay";

/**
 * Share row on the product page: Facebook, X and WhatsApp via `react-share`,
 * plus copy-link and, where the browser supports it, the native share sheet.
 * The canonical production URL is shared, never localhost or a preview host.
 */
export function ProductShare({ slug, name }: ProductShareProps) {
  const { t } = useDictionary();
  const showToast = useToastStore((state) => state.showToast);
  const canShareNatively = useNativeShare();

  const url = `${SITE_URL}/product/${slug}`;
  const title = t.shareText.replace("{name}", name);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(t.shareCopied);
    } catch {
      // Clipboard blocked (insecure context, denied permission).
      window.prompt(t.shareCopyLink, url);
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title: name, text: title, url });
    } catch {
      // The user dismissed the sheet, or sharing is unavailable.
    }
  };

  return (
    <div className="mt-7 flex flex-wrap items-center gap-2.5">
      <span className="text-[13px] font-medium text-stone">{t.shareLabel}</span>

      <FacebookShareButton url={url} className={buttonClass} title={title}>
        <FacebookIcon size={ICON_SIZE} round />
      </FacebookShareButton>

      <XShareButton url={url} title={title} className={buttonClass}>
        <XIcon size={ICON_SIZE} round />
      </XShareButton>

      <WhatsappShareButton
        url={url}
        title={title}
        separator=" — "
        className={buttonClass}
      >
        <WhatsappIcon size={ICON_SIZE} round />
      </WhatsappShareButton>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={t.shareCopyLink}
        title={t.shareCopyLink}
        className={`${buttonClass} cursor-pointer bg-sand text-ink hover:bg-ink hover:text-cream`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[17px] w-[17px]"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="11" height="11" rx="2.5" />
          <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
        </svg>
      </button>

      {canShareNatively && (
        <button
          type="button"
          onClick={handleNativeShare}
          aria-label={t.shareNative}
          title={t.shareNative}
          className={`${buttonClass} cursor-pointer bg-sand text-ink hover:bg-ink hover:text-cream`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[17px] w-[17px]"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="2.6" />
            <circle cx="6" cy="12" r="2.6" />
            <circle cx="18" cy="19" r="2.6" />
            <line x1="8.3" y1="10.8" x2="15.7" y2="6.2" />
            <line x1="8.3" y1="13.2" x2="15.7" y2="17.8" />
          </svg>
        </button>
      )}
    </div>
  );
}
