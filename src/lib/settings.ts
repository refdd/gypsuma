import type { Lang, StoreSettings } from "@/lib/types";

/**
 * Client-safe helpers around the store settings row. `DEFAULT_SETTINGS` is
 * both the seed data and the value rendered until the API answers, so it
 * mirrors what the storefront shipped with before settings were editable.
 */

export const DEFAULT_SETTINGS: StoreSettings = {
  delivery: { enabled: true, fee: 60, freeEnabled: true, freeThreshold: 1500 },
  contact: {
    phone: "+20 10 12088779",
    whatsapp: "+20 10 12088779",
    email: "hello@gypsuma.com",
  },
  ordering: { whatsapp: false },
  social: {
    instagram: "https://instagram.com/gypsuma",
    facebook: "https://facebook.com/gypsuma",
    tiktok: "https://tiktok.com/@gypsuma",
  },
  languages: { default: "ar", enabled: { en: true, ar: true } },
};

export const LANGS: Lang[] = ["en", "ar"];

/** Digits only, with Egypt's country code added to local 01x numbers. */
function toInternationalDigits(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";
  if (/^01[0125]\d{8}$/.test(digits)) return `20${digits.slice(1)}`;
  return digits;
}

/** `tel:` href for the public phone number, or "" when unset. */
export function phoneHref(settings: StoreSettings): string {
  const digits = toInternationalDigits(settings.contact.phone);
  return digits ? `tel:+${digits}` : "";
}

/** wa.me link for the store's WhatsApp number, optionally with a message. */
export function whatsappHref(settings: StoreSettings, text?: string): string {
  const digits = toInternationalDigits(
    settings.contact.whatsapp || settings.contact.phone,
  );
  if (!digits) return "";
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}

/** Social links that have a URL, in display order. */
export function socialLinks(
  settings: StoreSettings,
): { label: string; href: string }[] {
  return [
    { label: "Instagram", href: settings.social.instagram },
    { label: "Facebook", href: settings.social.facebook },
    { label: "TikTok", href: settings.social.tiktok },
  ].filter((link) => link.href.trim() !== "");
}

/** Delivery charge for an order amount (after discount). */
export function deliveryFor(amount: number, settings: StoreSettings): number {
  const { enabled, fee, freeEnabled, freeThreshold } = settings.delivery;
  if (!enabled) return 0;
  if (freeEnabled && amount >= freeThreshold) return 0;
  return fee;
}

export function enabledLangs(settings: StoreSettings): Lang[] {
  return LANGS.filter((lang) => settings.languages.enabled[lang]);
}

/** The language to show: the requested one if enabled, else the default. */
export function resolveLang(lang: Lang, settings: StoreSettings): Lang {
  if (settings.languages.enabled[lang]) return lang;
  const fallback = settings.languages.default;
  return settings.languages.enabled[fallback]
    ? fallback
    : (enabledLangs(settings)[0] ?? fallback);
}

/** Fills `{amount}` in dictionary strings such as the free-delivery note. */
export function fillAmount(template: string, amount: string): string {
  return template.replace("{amount}", amount);
}

/** Flat DB columns for a settings object (used by the API and the seed). */
export function toSettingsRow(settings: StoreSettings) {
  return {
    deliveryEnabled: settings.delivery.enabled,
    deliveryFee: settings.delivery.fee,
    freeDeliveryEnabled: settings.delivery.freeEnabled,
    freeDeliveryThreshold: settings.delivery.freeThreshold,
    phone: settings.contact.phone,
    whatsapp: settings.contact.whatsapp,
    whatsappOrderEnabled: settings.ordering.whatsapp,
    email: settings.contact.email,
    instagram: settings.social.instagram,
    facebook: settings.social.facebook,
    tiktok: settings.social.tiktok,
    defaultLang: settings.languages.default,
    enabledEn: settings.languages.enabled.en,
    enabledAr: settings.languages.enabled.ar,
  };
}
