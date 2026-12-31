"use client";

import { useState } from "react";
import Link from "next/link";
import { WhatsappOrderButton } from "@/components/store/whatsapp-order-button";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { computeCartTotals } from "@/lib/cart";
import { fillAmount } from "@/lib/settings";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";

export function CartSummary() {
  const { lang, t } = useDictionary();
  const products = useAllProducts();
  const settings = useSettings();
  const items = useCartStore((state) => state.items);
  const promoApplied = useCartStore((state) => state.promoApplied);
  const applyPromo = useCartStore((state) => state.applyPromo);
  const [code, setCode] = useState("");
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const totals = computeCartTotals(items, products, promoApplied, settings);
  const deliveryClosed = !settings.delivery.enabled;
  const { freeEnabled, freeThreshold } = settings.delivery;

  const handleApply = () => {
    const ok = applyPromo(code);
    setPromoMsg({ ok, text: ok ? t.promoOkMsg : t.promoBadMsg });
  };

  return (
    <div className="rounded-3xl border border-line bg-paper p-7.5">
      <div className="mb-4.5 font-display text-2xl font-semibold">
        {t.summary}
      </div>

      <div className="flex justify-between py-2 text-[15px] text-coffee">
        <span>{t.subtotal}</span>
        <span>{formatPrice(totals.subtotal, lang)}</span>
      </div>
      {totals.discount > 0 && (
        <div className="flex justify-between py-2 text-[15px] text-rust">
          <span>{t.discount}</span>
          <span>−{formatPrice(totals.discount, lang)}</span>
        </div>
      )}
      <div className="flex justify-between py-2 text-[15px] text-coffee">
        <span>{t.delivery}</span>
        <span className={cn(deliveryClosed && "text-rust")}>
          {deliveryClosed
            ? t.deliveryClosedShort
            : totals.delivery === 0
              ? t.deliveryFreeWord
              : formatPrice(totals.delivery, lang)}
        </span>
      </div>
      <div className="mt-2.5 flex justify-between border-t border-line-soft pt-4 text-[19px] font-semibold">
        <span>{t.total}</span>
        <span>{formatPrice(totals.total, lang)}</span>
      </div>

      <div className="mt-5.5 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t.promoPh}
          className="min-w-0 flex-1 rounded-full border border-border-field bg-cream px-4 py-3 text-sm outline-none placeholder:text-stone"
        />
        <button
          onClick={handleApply}
          className="cursor-pointer rounded-full bg-sand px-5.5 py-3 text-sm font-medium transition-colors hover:bg-ink hover:text-cream"
        >
          {t.apply}
        </button>
      </div>
      {promoMsg && (
        <div
          className={cn(
            "mt-2.5 text-[13px]",
            promoMsg.ok ? "text-[#5F8A4E]" : "text-rust",
          )}
        >
          {promoMsg.text}
        </div>
      )}

      <Link
        href="/checkout"
        className={cn(
          buttonVariants({ variant: "primary", size: "xl" }),
          "mt-5.5 w-full",
        )}
      >
        {t.checkoutBtn}
      </Link>
      <WhatsappOrderButton
        items={items}
        source="cart"
        promoApplied={promoApplied}
        className="mt-2.5 w-full"
      />
      <Link
        href="/shop"
        className="mt-2.5 block w-full p-2 text-center text-sm font-medium text-stone transition-colors hover:text-ink"
      >
        {t.continueShopping}
      </Link>
      {deliveryClosed ? (
        <div className="mt-3.5 text-center text-[12.5px] text-rust">
          {t.deliveryClosedTitle}
        </div>
      ) : freeEnabled ? (
        <div className="mt-3.5 text-center text-[12.5px] text-taupe">
          {fillAmount(t.freeShipNote, formatPrice(freeThreshold, lang))}
        </div>
      ) : null}
    </div>
  );
}
