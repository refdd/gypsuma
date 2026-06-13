import { Suspense } from "react";
import { ShopContent } from "@/components/store/shop/shop-content";

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
