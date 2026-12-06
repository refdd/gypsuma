import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "@/components/store/json-ld";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { ShopContent } from "@/components/store/shop/shop-content";
import {
  CATALOG_KEYS,
  getAllProducts,
  getCategories,
} from "@/lib/catalog-server";
import { buildShopJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Gypsum Décor & Frames",
  description:
    "Browse the Gypsuma collection — hand-cast gypsum vases, name trays and gift sets, plus framed wall art, delivered across Egypt in 3–7 days.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop Gypsum Décor & Frames | Gypsuma",
    description:
      "Hand-cast gypsum décor and framed wall art, delivered across Egypt.",
    url: "/shop",
  },
};

export default async function ShopPage() {
  const [products, categories, settings] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getSettingsSafe(),
  ]);

  return (
    <SwrFallback
      fallback={{
        [CATALOG_KEYS.products]: products,
        [CATALOG_KEYS.categories]: categories,
      }}
    >
      <JsonLd data={buildShopJsonLd(products, settings.languages.default)} />
      <Suspense>
        <ShopContent />
      </Suspense>
    </SwrFallback>
  );
}
