"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductGrid } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { trackAddToCart } from "@/lib/analytics";
import { formatPrice, looksLikeHtml } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useToastStore } from "@/stores/toast-store";
import { ProductShare } from "./product-share";
import { ProductGallery } from "./product-gallery";

export function ProductDetail({ productSlug }: { productSlug: string }) {
  const { lang, t } = useDictionary();
  const router = useRouter();
  const products = useAllProducts();
  const addItem = useCartStore((state) => state.addItem);
  const showToast = useToastStore((state) => state.showToast);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const product = products.find((p) => p.slug === productSlug);

  // Catalog still loading (or genuinely empty) — render nothing yet.
  if (!product) return <main className="min-h-[60vh]" />;

  const related = products
    .filter(
      (p) => p.categoryId === product.categoryId && p.slug !== product.slug,
    )
    .slice(0, 4);

  // Spec rows: use the product's own value, falling back to the default
  // for its line (gypsum pieces and frames have different defaults).
  const isFrame = product.category.line === "frames";
  const specDefaults = isFrame ? t.metaFrames : t.meta;
  const specValues = [
    product.specs.material[lang],
    product.specs.finish[lang],
    product.specs.care[lang],
    product.specs.delivery[lang],
  ];
  const specRows = specDefaults.map((row, i) => ({
    key: row.key,
    value: specValues[i]?.trim() || row.value,
  }));

  const handleAdd = () => {
    addItem(product.slug, qty, product.customizable ? note.trim() : "");
    trackAddToCart(product, qty);
    showToast(t.added);
  };

  const handleBuyNow = () => {
    addItem(product.slug, qty, product.customizable ? note.trim() : "");
    trackAddToCart(product, qty);
    router.push("/checkout");
  };

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-11">
      <Link
        href="/shop"
        className="mb-7.5 inline-block text-sm font-medium text-stone transition-colors hover:text-ink"
      >
        {t.productBack}
      </Link>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(330px,1fr))] items-start gap-[54px]">
        <ProductGallery
          img={product.img}
          gallery={product.gallery}
          alt={product.name[lang]}
        >
          {product.badge && (
            <div className="absolute start-4.5 top-4.5 rounded-full bg-ink px-[15px] py-[7px] text-[11.5px] uppercase tracking-[0.12em] text-cream">
              {product.badge[lang]}
            </div>
          )}
        </ProductGallery>

        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-taupe">
            {product.category.name[lang]}
          </div>
          <h1 className="mt-2.5 text-balance font-display text-[clamp(34px,4.4vw,54px)] font-semibold leading-[1.1]">
            {product.name[lang]}
          </h1>
          <div className="mt-4.5 text-[26px] font-semibold text-clay">
            {formatPrice(product.price, lang)}
          </div>
          {looksLikeHtml(product.desc[lang]) ? (
            <div
              className="rich-content mt-4.5 leading-[1.8] text-coffee"
              dangerouslySetInnerHTML={{ __html: product.desc[lang] }}
            />
          ) : (
            <p className="mt-4.5 text-pretty leading-[1.8] text-coffee">
              {product.desc[lang]}
            </p>
          )}

          {product.customizable && (
            <div className="mt-6">
              <Label>{isFrame ? t.personalLabelFrames : t.personalLabel}</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isFrame ? t.personalPhFrames : t.personalPh}
                className="max-w-[340px] bg-paper"
              />
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 rounded-full border border-border-soft p-[5px]">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-[42px] w-[42px] cursor-pointer rounded-full bg-sand text-[19px] text-ink"
              >
                −
              </button>
              <span className="min-w-[44px] text-center text-base font-semibold">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="h-[42px] w-[42px] cursor-pointer rounded-full bg-sand text-[19px] text-ink"
              >
                +
              </button>
            </div>
            <Button
              onClick={handleAdd}
              size="xl"
              className="min-w-[220px] flex-1"
            >
              {t.addToCartBtn}
            </Button>
            <Button
              onClick={handleBuyNow}
              variant="accent"
              size="xl"
              className="basis-full"
            >
              {t.buyNowBtn}
            </Button>
          </div>

          <ProductShare slug={product.slug} name={product.name[lang]} />

          <div className="mt-8.5 border-t border-line-soft">
            {specRows.map(({ key, value }) => (
              <div
                key={key}
                className="flex justify-between gap-4.5 border-b border-sand py-3.5 text-[14.5px]"
              >
                <span className="text-stone">{key}</span>
                <span className="max-w-[60%] text-end text-ink">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-[90px]">
          <h2 className="mb-6.5 font-display text-[clamp(26px,3vw,38px)] font-semibold">
            {t.relatedTitle}
          </h2>
          <ProductGrid products={related} mobile="slider" />
        </div>
      )}
    </main>
  );
}
