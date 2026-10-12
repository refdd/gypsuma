"use client";

import Link from "next/link";
import { useDictionary } from "@/hooks/use-dictionary";
import { trackAddToCart } from "@/lib/analytics";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/stores/cart-store";
import { useToastStore } from "@/stores/toast-store";

/**
 * Compact, image-led product card: square photo with the badge tucked into
 * its corner, small type underneath, and a full-width add button so every
 * card in a row lines up. Sized for six-per-row on desktop and ~2.3 visible
 * in the mobile slider.
 */
export function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useDictionary();
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product.slug);
    trackAddToCart(product, 1);
    showToast(t.added);
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex h-full flex-col text-start"
    >
      <div className="relative aspect-square overflow-hidden rounded-[14px] bg-linen">
        <img
          src={product.img}
          alt={product.name[lang]}
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {product.badge && (
          <div className="absolute bottom-2.5 start-2.5 rounded-full bg-paper/92 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-ink shadow-[0_2px_8px_rgba(36,46,82,0.10)]">
            {product.badge[lang]}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <div className="line-clamp-2 text-[13px] font-medium leading-[1.35] text-ink">
          {product.name[lang]}
        </div>
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-taupe">
          {product.category.name[lang]}
        </div>
        <div className="mt-1 text-[13.5px] font-semibold text-ink">
          {formatPrice(product.price, lang)}
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="mt-3 w-full cursor-pointer rounded-[10px] border border-border-soft py-2 text-[12.5px] font-medium text-ink transition-colors duration-250 hover:border-ink hover:bg-ink hover:text-cream"
      >
        {t.addBtn}
      </button>
    </Link>
  );
}
