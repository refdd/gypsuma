"use client";

import { FadeIn } from "@/components/store/fade-in";
import { ProductCard } from "@/components/store/product-card";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductGridProps {
  products: Product[];
  /**
   * Layout below the `md` breakpoint. `slider` is a swipeable, snap-aligned
   * row that shows ~2.3 cards so the next one peeks in; `grid` is two
   * columns. From `md` up both become a grid: 4 per row, then 6 from `lg`.
   */
  mobile?: "slider" | "grid";
  /**
   * Fade the whole track up when it scrolls into view. Deliberately not
   * per-card: cards parked off-screen inside the slider would otherwise stay
   * invisible until swiped in, then fade late.
   */
  animate?: boolean;
  className?: string;
}

// 2.3 cards + the two 12px gaps between them fill the row.
const SLIDER_ITEM = "shrink-0 snap-start basis-[calc((100%_-_24px)/2.3)]";

export function ProductGrid({
  products,
  mobile = "grid",
  animate = false,
  className,
}: ProductGridProps) {
  const slider = mobile === "slider";

  const track = (
    <div
      className={cn(
        slider
          ? "-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] scroll-ps-6 [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0"
          : "grid grid-cols-2 gap-3",
        "md:grid-cols-4 md:gap-4 lg:grid-cols-6",
        className,
      )}
    >
      {products.map((product) => (
        <div
          key={product.slug}
          className={cn("min-w-0", slider && `${SLIDER_ITEM} md:basis-auto`)}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );

  return animate ? <FadeIn>{track}</FadeIn> : track;
}
