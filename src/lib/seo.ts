import { phoneHref, socialLinks } from "@/lib/settings";
import type { StoreSettings } from "@/lib/types";

/** Canonical production origin — used for metadataBase, sitemap and JSON-LD. */
export const SITE_URL = "https://www.gypsuma.com";
export const SITE_NAME = "Gypsuma";
export const SITE_TITLE = "Gypsuma — Handmade Gypsum Décor";
export const SITE_DESCRIPTION =
  "Custom name trays, sculptural vases and bukhoor sets — hand-cast in small batches from natural gypsum in our Cairo workshop and delivered across Egypt.";
/** 1200x630 social share card (the stacked lockup on ivory). */
export const OG_IMAGE = "/images/og-cover.png";
/** Square brand mark for structured data / rich results. */
export const LOGO_IMAGE = "/images/favicon/android-chrome-512x512.png";

export const SITE_KEYWORDS = [
  "Gypsuma",
  "handmade gypsum",
  "gypsum décor",
  "custom name tray",
  "name tray Egypt",
  "gypsum vase",
  "bukhoor set",
  "handmade gifts Egypt",
  "جيبسوما",
  "جبس يدوي",
  "صواني أسماء",
  "ديكور جبس",
];

/** Organization + WebSite structured data rendered once in the root layout. */
export function buildSiteJsonLd(settings: StoreSettings) {
  const telephone = phoneHref(settings).replace(/^tel:/, "");
  const languages = (["en", "ar"] as const).filter(
    (lang) => settings.languages.enabled[lang],
  );
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}${LOGO_IMAGE}`,
        ...(settings.contact.email && { email: settings.contact.email }),
        ...(telephone && { telephone }),
        sameAs: socialLinks(settings).map((s) => s.href),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Cairo",
          addressCountry: "EG",
        },
        contactPoint: {
          "@type": "ContactPoint",
          ...(telephone && { telephone }),
          contactType: "customer service",
          availableLanguage: languages,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: languages,
      },
    ],
  };
}
