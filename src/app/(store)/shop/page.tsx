import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopContent } from "@/components/store/shop/shop-content";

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

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
