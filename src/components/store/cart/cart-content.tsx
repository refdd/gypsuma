"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { useCartStore } from "@/stores/cart-store";
import { CartItemRow } from "./cart-item-row";
import { CartSummary } from "./cart-summary";

export function CartContent() {
  const { t } = useDictionary();
  const items = useCartStore((state) => state.items);
  const products = useAllProducts();

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <h1 className="font-display text-[clamp(38px,5vw,58px)] font-semibold">
        {t.cartTitle}
      </h1>

      {items.length === 0 ? (
        <div className="mt-9 rounded-[26px] border border-dashed border-border-soft bg-paper/50 px-5 py-[90px] text-center">
          <div className="font-display text-3xl font-semibold text-stone">
            {t.emptyCart}
          </div>
          <Link
            href="/shop"
            className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-5.5`}
          >
            {t.emptyCartCta}
          </Link>
        </div>
      ) : (
        <div className="mt-9.5 grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] items-start gap-10">
          <div className="flex flex-col gap-3.5">
            {items.map((item, index) => {
              const product = products.find(
                (p) => p.slug === item.productSlug,
              );
              if (!product) return null;
              return (
                <CartItemRow
                  key={`${item.productSlug}-${item.variantId}-${item.note}-${index}`}
                  item={item}
                  index={index}
                  product={product}
                />
              );
            })}
          </div>
          <CartSummary />
        </div>
      )}
    </main>
  );
}
