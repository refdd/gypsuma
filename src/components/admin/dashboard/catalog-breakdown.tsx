"use client";

import { useCategories } from "@/hooks/use-products";

export function CatalogBreakdown() {
  const categories = useCategories();
  const max = Math.max(1, ...categories.map((c) => c.productCount));

  return (
    <div className="rounded-[20px] border border-line bg-paper p-5 sm:p-6.5">
      <div className="mb-4.5 font-display text-xl font-semibold">Catalog</div>
      {categories.map((category) => (
        <div key={category.id} className="mb-3.5">
          <div className="mb-1.5 flex justify-between text-[13.5px]">
            <span>{category.name.en}</span>
            <span className="text-taupe">{category.productCount}</span>
          </div>
          <div className="h-[7px] overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-clay transition-[width] duration-500"
              style={{
                width: `${Math.round((category.productCount / max) * 100)}%`,
              }}
            />
          </div>
        </div>
      ))}
      <div className="mt-5 border-t border-sand pt-4 text-[13.5px] leading-[1.7] text-stone">
        Custom products added here appear instantly in the storefront shop.
      </div>
    </div>
  );
}
