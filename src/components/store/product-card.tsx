"use client";

import Link from "next/link";
import { useDictionary } from "@/hooks/use-dictionary";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/stores/cart-store";
import { useToastStore } from "@/stores/toast-store";

export function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useDictionary();
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product.slug);
    showToast(t.added);
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-paper text-start transition-all duration-350 hover:-translate-y-[5px] hover:shadow-[0_24px_48px_rgba(34,30,26,0.10)]"
    >
      <div className="relative aspect-square overflow-hidden bg-linen">
        <img
          src={product.img}
          alt={product.name[lang]}
          className="block h-full w-full object-cover"
        />
        {product.badge && (
          <div className="absolute start-3.5 top-3.5 rounded-full bg-ink px-[13px] py-1.5 text-[11px] uppercase tracking-[0.12em] text-cream">
            {product.badge[lang]}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-4.5 pb-4.5 pt-4">
        <div className="text-[11px] uppercase tracking-[0.16em] text-taupe">
          {product.category.name[lang]}
        </div>
        <div className="font-display text-[21px] font-semibold leading-[1.15] text-ink">
          {product.name[lang]}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2.5 pt-2.5">
          <span className="text-[15px] font-semibold">
            {formatPrice(product.price, lang)}
          </span>
          <button
            onClick={handleAdd}
            className="cursor-pointer rounded-full bg-sand px-[17px] py-[9px] text-[13px] font-medium text-ink transition-colors hover:bg-ink hover:text-cream"
          >
            {t.addBtn}
          </button>
        </div>
      </div>
    </Link>
  );
}
