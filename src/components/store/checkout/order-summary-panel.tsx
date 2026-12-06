"use client";

import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { lineAvailable, lineVariant, type CartTotals } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";

interface OrderSummaryPanelProps {
  totals: CartTotals;
  cartEmpty: boolean;
  submitting?: boolean;
  /** Admin paused delivery: explain and block ordering. */
  deliveryClosed?: boolean;
}

export function OrderSummaryPanel({
  totals,
  cartEmpty,
  submitting,
  deliveryClosed = false,
}: OrderSummaryPanelProps) {
  const { lang, t } = useDictionary();
  const items = useCartStore((state) => state.items);
  const products = useAllProducts();

  return (
    <div className="sticky top-[90px] rounded-3xl bg-ink p-7.5 text-cream">
      <div className="mb-4.5 font-display text-[22px] font-semibold">
        {t.orderSummary}
      </div>

      <div className="flex max-h-[260px] flex-col gap-3 overflow-auto">
        {items.map((item, index) => {
          // Hidden products and removed sizes are not sent with the order.
          const product = lineAvailable(products, item);
          if (!product) return null;
          const variant = lineVariant(product, item.variantId);
          const unitPrice = variant?.price ?? product.price;
          return (
            <div key={index} className="flex items-center gap-3">
              <img
                src={product.img}
                alt={product.name[lang]}
                className="h-12 w-12 rounded-[10px] object-cover"
              />
              <div className="flex-1 text-sm">
                {product.name[lang]} × {item.qty}
                {variant && (
                  <div className="text-[12.5px] text-gold-soft">
                    {t.variantLabel}: {variant.label[lang]}
                  </div>
                )}
              </div>
              <div className="text-sm text-gold">
                {formatPrice(unitPrice * item.qty, lang)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4.5 border-t border-ink-soft pt-3.5">
        <div className="flex justify-between py-1.5 text-[14.5px] text-gold-soft">
          <span>{t.subtotal}</span>
          <span>{formatPrice(totals.subtotal, lang)}</span>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between py-1.5 text-[14.5px] text-clay-soft">
            <span>{t.discount}</span>
            <span>−{formatPrice(totals.discount, lang)}</span>
          </div>
        )}
        <div className="flex justify-between py-1.5 text-[14.5px] text-gold-soft">
          <span>{t.delivery}</span>
          <span>
            {deliveryClosed
              ? t.deliveryClosedShort
              : totals.delivery === 0
                ? t.deliveryFreeWord
                : formatPrice(totals.delivery, lang)}
          </span>
        </div>
        <div className="mt-2 flex justify-between border-t border-ink-soft pt-3.5 text-[19px] font-semibold">
          <span>{t.total}</span>
          <span>{formatPrice(totals.total, lang)}</span>
        </div>
      </div>

      {deliveryClosed && (
        <div className="mt-3.5 rounded-xl border border-[rgba(213,173,88,0.5)] bg-[rgba(213,173,88,0.18)] px-4 py-3 text-[13.5px] text-[#E5C98E]">
          <div className="font-semibold">{t.deliveryClosedTitle}</div>
          <div className="mt-1 text-[13px] leading-[1.6] opacity-90">
            {t.deliveryClosedBody}
          </div>
        </div>
      )}

      {cartEmpty && (
        <div className="mt-3.5 rounded-xl border border-[rgba(213,173,88,0.5)] bg-[rgba(213,173,88,0.18)] px-4 py-3 text-[13.5px] text-[#E5C98E]">
          {t.emptyCart}
        </div>
      )}

      <button
        type="submit"
        disabled={cartEmpty || submitting || deliveryClosed}
        className="mt-5 w-full cursor-pointer rounded-full bg-clay py-[17px] text-[15.5px] font-semibold text-[#FFFDF9] transition-colors hover:bg-clay-deep disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "…" : t.placeOrder}
      </button>
    </div>
  );
}
