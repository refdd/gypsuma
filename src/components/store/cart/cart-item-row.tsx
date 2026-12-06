"use client";

import { useDictionary } from "@/hooks/use-dictionary";
import { lineVariant } from "@/lib/cart";
import type { CartItem, Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";

interface CartItemRowProps {
  item: CartItem;
  index: number;
  product: Product;
}

export function CartItemRow({ item, index, product }: CartItemRowProps) {
  const { lang, t } = useDictionary();
  const incItem = useCartStore((state) => state.incItem);
  const decItem = useCartStore((state) => state.decItem);
  const removeItem = useCartStore((state) => state.removeItem);
  // null = the store removed this size since it was added.
  const variant = lineVariant(product, item.variantId);
  const unitPrice = variant ? variant.price : product.price;
  const gone = variant === null;

  return (
    <div className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-paper p-3.5 sm:flex-row sm:items-center sm:gap-4.5">
      <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4.5">
        <img
          src={product.img}
          alt={product.name[lang]}
          className="h-[72px] w-[72px] shrink-0 rounded-[14px] bg-linen object-cover sm:h-[92px] sm:w-[92px]"
        />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[19px] font-semibold">
            {product.name[lang]}
          </div>
          {variant && (
            <div className="mt-0.5 text-[13px] text-coffee">
              {t.variantLabel}: {variant.label[lang]}
            </div>
          )}
          {gone && (
            <div className="mt-0.5 text-[12.5px] text-rust">{t.variantGone}</div>
          )}
          {item.note && (
            <div className="mt-0.5 text-[12.5px] text-taupe">
              &ldquo;{item.note}&rdquo;
            </div>
          )}
          {!gone && (
            <div className="mt-1 text-sm text-stone">
              {formatPrice(unitPrice, lang)}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 sm:gap-4.5">
        <div className="flex items-center gap-[3px] rounded-full border border-border-field p-[3px]">
          <button
            onClick={() => decItem(index)}
            className="h-8 w-8 cursor-pointer rounded-full bg-sand text-base"
          >
            −
          </button>
          <span className="min-w-[30px] text-center text-sm font-semibold">
            {item.qty}
          </span>
          <button
            onClick={() => incItem(index)}
            className="h-8 w-8 cursor-pointer rounded-full bg-sand text-base"
          >
            +
          </button>
        </div>
        <div className="flex items-center gap-2 sm:gap-4.5">
          <div className="min-w-[86px] text-end text-[15px] font-semibold">
            {gone ? "—" : formatPrice(unitPrice * item.qty, lang)}
          </div>
          <button
            onClick={() => removeItem(index)}
            title={t.remove}
            className="h-[34px] w-[34px] shrink-0 cursor-pointer rounded-full text-[17px] text-taupe transition-colors hover:bg-sand hover:text-ink"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
