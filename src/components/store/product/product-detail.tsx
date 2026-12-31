"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductGrid } from "@/components/store/product-grid";
import { WhatsappOrderButton } from "@/components/store/whatsapp-order-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { trackAddToCart } from "@/lib/analytics";
import { cn, formatPrice, looksLikeHtml } from "@/lib/utils";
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
  const [pickedId, setPickedId] = useState("");
  const [sizeError, setSizeError] = useState(false);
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
  // Frames with sizes: the default "Size" row lists them instead of
  // telling the buyer to ask.
  if (isFrame && product.variants.length > 0 && !specValues[1]?.trim()) {
    specValues[1] = product.variants.map((v) => v.label[lang]).join(" · ");
  }
  const specRows = specDefaults.map((row, i) => ({
    key: row.key,
    value: specValues[i]?.trim() || row.value,
  }));

  // Sizes: a single size is chosen for the buyer; with several they pick.
  const variants = product.variants;
  const variant =
    variants.length === 1
      ? variants[0]
      : variants.find((v) => v.id === pickedId);
  const needsSize = variants.length > 0 && !variant;
  const hasRange = new Set(variants.map((v) => v.price)).size > 1;
  const priceText = variant
    ? formatPrice(variant.price, lang)
    : hasRange
      ? t.priceFrom.replace("{price}", formatPrice(product.price, lang))
      : formatPrice(variants[0]?.price ?? product.price, lang);

  /** False, with a prompt to the buyer, while a size still has to be picked. */
  const checkSize = () => {
    if (!needsSize) return true;
    setSizeError(true);
    showToast(t.variantPick);
    return false;
  };

  /** Adds the current selection; false when a size still has to be picked. */
  const add = () => {
    if (!checkSize()) return false;
    addItem(
      product.slug,
      variant?.id ?? "",
      qty,
      product.customizable ? note.trim() : "",
    );
    trackAddToCart(product, qty, variant);
    return true;
  };

  const handleAdd = () => {
    if (add()) showToast(t.added);
  };

  const handleBuyNow = () => {
    if (add()) router.push("/checkout");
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
          <div
            aria-live="polite"
            className="mt-4.5 text-[26px] font-semibold text-clay"
          >
            {priceText}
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

          {variants.length > 0 && (
            <fieldset className="mt-6">
              <legend className="mb-2.5 text-[13.5px] font-medium text-coffee">
                {t.variantLabel}
                {variant && (
                  <span className="ms-2 font-normal text-taupe">
                    · {variant.label[lang]}
                  </span>
                )}
              </legend>
              <div
                className={cn(
                  "flex flex-wrap gap-2.5 rounded-2xl transition-shadow",
                  sizeError && needsSize && "ring-2 ring-clay ring-offset-4 ring-offset-cream",
                )}
              >
                {variants.map((v) => {
                  const selected = variant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setPickedId(v.id);
                        setSizeError(false);
                      }}
                      className={cn(
                        "flex min-w-[96px] cursor-pointer flex-col items-start rounded-[14px] border px-4 py-2.5 text-start transition-colors",
                        selected
                          ? "border-ink bg-ink text-cream"
                          : "border-border-soft bg-paper text-ink hover:border-ink",
                      )}
                    >
                      <span className="text-[14.5px] font-medium">
                        {v.label[lang]}
                      </span>
                      {hasRange && (
                        <span
                          className={cn(
                            "text-[12.5px]",
                            selected ? "text-gold-soft" : "text-taupe",
                          )}
                        >
                          {formatPrice(v.price, lang)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {sizeError && needsSize && (
                <div className="mt-2 text-[13px] text-rust">{t.variantPick}</div>
              )}
            </fieldset>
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
            <WhatsappOrderButton
              items={[
                {
                  productSlug: product.slug,
                  variantId: variant?.id ?? "",
                  qty,
                  note: product.customizable ? note.trim() : "",
                },
              ]}
              source="product"
              onBeforeOrder={checkSize}
              className="basis-full"
            />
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
