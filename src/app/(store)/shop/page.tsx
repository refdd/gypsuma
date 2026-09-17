import type { Metadata } from "next";
import { Suspense } from "react";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { ShopContent } from "@/components/store/shop/shop-content";
import {
  CATALOG_KEYS,
  getAllProducts,
  getCategories,
} from "@/lib/catalog-server";

export const metadata: Metadata = {
  title: "Shop Handmade Gypsum Décor",
  description:
    "Browse the full Gypsuma collection — custom name trays, sculptural vases and bukhoor sets, hand-cast to order in 3–7 days and delivered across Egypt.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop Handmade Gypsum Décor | Gypsuma",
    description:
      "Custom name trays, sculptural vases and bukhoor sets, hand-cast to order and delivered across Egypt.",
    url: "/shop",
  },
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getCategories(),
  ]);

  return (
    <SwrFallback
      fallback={{
        [CATALOG_KEYS.products]: products,
        [CATALOG_KEYS.categories]: categories,
      }}
    >
      <Suspense>
        <ShopContent />
      </Suspense>
    </SwrFallback>
  );
}
