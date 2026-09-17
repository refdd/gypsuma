"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { ProductGrid } from "@/components/store/product-grid";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useFeaturedProducts } from "@/hooks/use-products";

export function FeaturedSection() {
  const { t } = useDictionary();
  const featured = useFeaturedProducts();

  if (featured.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-7.5 pt-24">
      <FadeIn className="mb-9.5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <Kicker>{t.featuredKicker}</Kicker>
          <h2 className="mt-2.5 font-display text-[clamp(32px,4vw,50px)] font-semibold leading-[1.1]">
            {t.featuredTitle}
          </h2>
        </div>
        <Link
          href="/shop"
          className="border-b border-ink pb-[3px] text-[15px] font-medium text-ink"
        >
          {t.viewAll}
        </Link>
      </FadeIn>
      <ProductGrid products={featured} mobile="slider" animate />
    </section>
  );
}
