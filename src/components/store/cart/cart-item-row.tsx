"use client";

import { useDictionary } from "@/hooks/use-dictionary";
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

  return (
    <div className="flex items-center gap-4.5 rounded-[20px] border border-line bg-paper p-3.5">
      <img
        src={product.img}
        alt={product.name[lang]}
        className="h-[92px] w-[92px] rounded-[14px] bg-linen object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="font-display text-[19px] font-semibold">
          {product.name[lang]}
        </div>
        {item.note && (
          <div className="mt-0.5 text-[12.5px] text-taupe">
            &ldquo;{item.note}&rdquo;
          </div>
        )}
        <div className="mt-1 text-sm text-stone">
          {formatPrice(product.price, lang)}
        </div>
      </div>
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
      <div className="min-w-[86px] text-end text-[15px] font-semibold">
        {formatPrice(product.price * item.qty, lang)}
      </div>
      <button
        onClick={() => removeItem(index)}
        title={t.remove}
        className="h-[34px] w-[34px] cursor-pointer rounded-full text-[17px] text-taupe transition-colors hover:bg-sand hover:text-ink"
      >
        ×
      </button>
    </div>
  );
}
