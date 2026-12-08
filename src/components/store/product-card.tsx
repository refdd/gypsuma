"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  // One size is picked for you; several need the product page's picker.
  const onlyVariant =
    product.variants.length === 1 ? product.variants[0] : undefined;
  const needsPicker = product.variants.length > 1;
  const hasRange =
    needsPicker &&
    new Set(product.variants.map((v) => v.price)).size > 1;
  const priceLabel = hasRange
    ? t.priceFrom.replace("{price}", formatPrice(product.price, lang))
    : formatPrice(onlyVariant?.price ?? product.price, lang);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (needsPicker) {
      router.push(`/product/${product.slug}`);
      return;
    }
    addItem(product.slug, onlyVariant?.id ?? "");
    trackAddToCart(product, 1, onlyVariant);
    showToast(t.added);
  };

  // Personalised pieces need their note and multi-size pieces their size,
  // which only the detail page collects, so those go there instead.
  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.customizable || needsPicker) {
      router.push(`/product/${product.slug}`);
      return;
    }
    addItem(product.slug, onlyVariant?.id ?? "");
    trackAddToCart(product, 1, onlyVariant);
    router.push("/checkout");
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
          {priceLabel}
        </div>
      </div>

      <div className="mt-3 flex gap-1.5">
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 cursor-pointer whitespace-nowrap rounded-[10px] border border-border-soft py-2 text-[12.5px] font-medium text-ink transition-colors duration-250 hover:border-ink hover:bg-ink hover:text-cream"
        >
          {t.addBtn}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="flex-1 cursor-pointer whitespace-nowrap rounded-[10px] border border-clay bg-clay py-2 text-[12.5px] font-semibold text-[#FFFDF9] transition-colors duration-250 hover:border-clay-deep hover:bg-clay-deep"
        >
          {t.buyNowBtn}
        </button>
      </div>
    </Link>
  );
}
