"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { ProductCard } from "@/components/store/product-card";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { FEATURED_IDS } from "@/lib/data/products";

export function FeaturedSection() {
  const { t } = useDictionary();
  const products = useAllProducts();
  const featured = FEATURED_IDS.map((id) =>
    products.find((p) => p.id === id),
  ).filter((p) => p !== undefined);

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
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5.5">
        {featured.map((product, i) => (
          <FadeIn key={product.id} delay={i * 0.08}>
            <ProductCard product={product} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
