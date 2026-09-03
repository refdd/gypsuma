"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts, useCategories } from "@/hooks/use-products";
import { cn } from "@/lib/utils";

const ALL = "all";

export function ShopContent() {
  const { lang, t } = useDictionary();
  const products = useAllProducts();
  const categories = useCategories();
  const searchParams = useSearchParams();
  const rawParam = searchParams.get("cat");
  const paramCat =
    rawParam && categories.some((c) => c.id === rawParam) ? rawParam : null;

  // The URL drives the category until the user picks a pill; a pill choice
  // overrides the URL until the URL changes again.
  const [override, setOverride] = useState<{
    param: string | null;
    cat: string;
  } | null>(null);
  const cat =
    override && override.param === paramCat ? override.cat : (paramCat ?? ALL);
  const setCat = (next: string) => setOverride({ param: paramCat, cat: next });

  const pills = [
    { id: ALL, label: t.allPieces },
    ...categories.map((c) => ({ id: c.id, label: c.name[lang] })),
  ];
  const list =
    cat === ALL ? products : products.filter((p) => p.categoryId === cat);

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <Kicker>{t.shopKicker}</Kicker>
      <h1 className="mt-3 font-display text-[clamp(38px,5vw,62px)] font-semibold leading-[1.08]">
        {t.shopTitle}
      </h1>
      <p className="mt-3.5 max-w-[520px] leading-[1.7] text-coffee">
        {t.shopSub}
      </p>

      <div className="mb-2.5 mt-8.5 flex flex-wrap gap-2.5">
        {pills.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setCat(id)}
            className={cn(
              "cursor-pointer rounded-full border px-5 py-2.5 text-sm transition-all",
              cat === id
                ? "border-ink bg-ink text-cream"
                : "border-border-soft bg-transparent text-coffee hover:bg-[#EFE6D8]",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mb-6 mt-1.5 text-[13px] text-taupe">
        {lang === "en" ? `${list.length} pieces` : `${list.length} قطعة`}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5.5">
        {list.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </main>
  );
}
