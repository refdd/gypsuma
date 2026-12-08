"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/store/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import {
  useAllProducts,
  useCategories,
  useProductsLoading,
} from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { whatsappHref } from "@/lib/settings";
import { PRODUCT_LINES, type ProductLine } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";
type LineFilter = ProductLine | typeof ALL;

export function ShopContent() {
  const { lang, t } = useDictionary();
  const products = useAllProducts();
  const loading = useProductsLoading();
  const categories = useCategories();
  const settings = useSettings();
  const searchParams = useSearchParams();

  const rawCat = searchParams.get("cat");
  const paramCat =
    rawCat && categories.some((c) => c.id === rawCat) ? rawCat : null;
  const rawLine = searchParams.get("line");
  // A category in the URL implies its line; otherwise honour ?line=.
  const paramLine: LineFilter =
    (paramCat && categories.find((c) => c.id === paramCat)?.line) ||
    (PRODUCT_LINES.includes(rawLine as ProductLine)
      ? (rawLine as ProductLine)
      : ALL);
  const urlKey = `${paramLine}|${paramCat ?? ""}`;

  // The URL drives the filters until the user picks a tab or pill; that
  // choice overrides the URL until the URL changes again.
  const [override, setOverride] = useState<{
    key: string;
    line: LineFilter;
    cat: string;
  } | null>(null);
  const fromUrl = !override || override.key !== urlKey;
  const line = fromUrl ? paramLine : override.line;
  const cat = fromUrl ? (paramCat ?? ALL) : override.cat;

  const pickLine = (next: LineFilter) =>
    setOverride({ key: urlKey, line: next, cat: ALL });
  const pickCat = (next: string) =>
    setOverride({ key: urlKey, line, cat: next });

  // Only offer the line tabs once both lines have a category.
  const linesInUse = PRODUCT_LINES.filter((l) =>
    categories.some((c) => c.line === l),
  );
  const showTabs = linesInUse.length > 1;

  const lineCats =
    line === ALL ? categories : categories.filter((c) => c.line === line);
  const pills = [
    { id: ALL, label: t.allPieces },
    ...lineCats.map((c) => ({ id: c.id, label: c.name[lang] })),
  ];

  const list = products.filter(
    (p) =>
      (line === ALL || p.category.line === line) &&
      (cat === ALL || p.categoryId === cat),
  );

  const emptyName =
    cat !== ALL
      ? (categories.find((c) => c.id === cat)?.name[lang] ?? "")
      : line !== ALL
        ? t.lines[line].title
        : "";
  const whatsUrl = whatsappHref(
    settings,
    t.emptyWhatsMsg.replace("{name}", emptyName || t.allPieces),
  );

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <Kicker>{t.shopKicker}</Kicker>
      <h1 className="mt-3 font-display text-[clamp(38px,5vw,62px)] font-semibold leading-[1.08]">
        {line === ALL ? t.shopTitle : t.lines[line].title}
      </h1>
      <p className="mt-3.5 max-w-[520px] leading-[1.7] text-coffee">
        {line === ALL ? t.shopSub : t.lines[line].desc}
      </p>

      {showTabs && (
        <div
          role="tablist"
          className="mt-8 inline-flex rounded-full border border-border-soft bg-paper/60 p-1"
        >
          {([ALL, ...PRODUCT_LINES] as LineFilter[]).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={line === l}
              onClick={() => pickLine(l)}
              className={cn(
                "cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors",
                line === l
                  ? "bg-ink text-cream"
                  : "text-coffee hover:text-ink",
              )}
            >
              {l === ALL ? t.lineAll : t.lines[l].label}
            </button>
          ))}
        </div>
      )}

      <div
        className={cn(
          "mb-2.5 flex flex-wrap gap-2.5",
          showTabs ? "mt-5" : "mt-8.5",
        )}
      >
        {pills.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => pickCat(id)}
            className={cn(
              "cursor-pointer rounded-full border px-5 py-2.5 text-sm transition-all",
              cat === id
                ? "border-ink bg-ink text-cream"
                : "border-border-soft bg-transparent text-coffee hover:bg-[#F0E9DB]",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mb-6 mt-1.5 text-[13px] text-taupe">
        {lang === "en" ? `${list.length} pieces` : `${list.length} قطعة`}
      </div>

      {/* SWR reports loading while server-seeded data is shown, so a
          non-empty catalog also counts as loaded. */}
      {list.length === 0 && (products.length > 0 || !loading) ? (
        <div className="rounded-[28px] border border-dashed border-line-warm bg-paper/60 px-6 py-16 text-center">
          <h2 className="font-display text-[clamp(24px,3vw,32px)] font-semibold">
            {t.emptyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-[440px] leading-[1.7] text-coffee">
            {t.emptyBody}
          </p>
          {whatsUrl && (
            <a
              href={whatsUrl}
              target="_blank"
              rel="noopener"
              className={cn(
                buttonVariants({ variant: "primary", size: "lg" }),
                "mt-6",
              )}
            >
              {t.emptyCta}
            </a>
          )}
        </div>
      ) : (
        <ProductGrid products={list} />
      )}
    </main>
  );
}
