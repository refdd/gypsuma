"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllProducts } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics";
import { apiSend } from "@/lib/api-client";
import { computeCartTotals, lineAvailable, lineVariant } from "@/lib/cart";
import { PROMO_CODE } from "@/lib/i18n";
import { buildCheckoutSchema, type CheckoutFormValues } from "@/lib/validation";
import type { Order, OrderLocation } from "@/lib/types";
import { useCartStore } from "@/stores/cart-store";
import { useOrderStore } from "@/stores/order-store";
import { useToastStore } from "@/stores/toast-store";
import { CheckoutForm } from "./checkout-form";
import { OrderSummaryPanel } from "./order-summary-panel";

export function CheckoutContent() {
  const { lang, t } = useDictionary();
  const router = useRouter();
  const products = useAllProducts();
  const settings = useSettings();
  const deliveryClosed = !settings.delivery.enabled;
  const items = useCartStore((state) => state.items);
  const promoApplied = useCartStore((state) => state.promoApplied);
  const clearCart = useCartStore((state) => state.clear);
  const setLastOrderNo = useOrderStore((state) => state.setLastOrderNo);
  const setReviewOptIn = useOrderStore((state) => state.setReviewOptIn);
  const showToast = useToastStore((state) => state.showToast);
  const [submitting, setSubmitting] = useState(false);
  const [location, setLocation] = useState<OrderLocation | null>(null);

  const schema = useMemo(() => buildCheckoutSchema(t), [t]);
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      city: t.cities[0],
      address: "",
      notes: "",
      payment: "cod",
      cardNumber: "",
      cardExpiry: "",
      cardCvv: "",
    },
  });

  const totals = computeCartTotals(items, products, promoApplied, settings);

  // begin_checkout once per visit, after the persisted cart and the catalog
  // (for prices) have both loaded. The ref survives re-renders and the
  // Strict Mode double effect.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || items.length === 0 || products.length === 0)
      return;
    const lines = items.flatMap((item) => {
      const product = lineAvailable(products, item);
      if (!product) return [];
      const variant = lineVariant(product, item.variantId) ?? undefined;
      return [{ product, qty: item.qty, variant }];
    });
    if (lines.length === 0) return;
    checkoutTracked.current = true;
    trackBeginCheckout(lines, totals.discount);
  }, [items, products, totals.discount]);

  const onSubmit = async (values: CheckoutFormValues) => {
    if (deliveryClosed) {
      showToast(t.deliveryClosedShort);
      return;
    }
    // Products hidden — or sizes removed — since they were added are
    // invisible in the summary; don't send them (the server would reject
    // the whole order).
    const available = items.filter((item) => lineAvailable(products, item));
    if (available.length === 0) {
      router.push("/cart");
      return;
    }
    setSubmitting(true);
    try {
      const order = await apiSend<Order>("/api/orders", "POST", {
        payment: values.payment,
        promoCode: promoApplied ? PROMO_CODE : "",
        lang,
        customer: {
          name: values.name,
          phone: values.phone,
          email: values.email ?? "",
          city: values.city,
          address: values.address,
          notes: values.notes ?? "",
        },
        location,
        items: available.map((item) => ({
          productSlug: item.productSlug,
          variantId: item.variantId,
          qty: item.qty,
          note: item.note,
        })),
      });
      // Cash on delivery is confirmed once the server saves the order. Card
      // payment has no gateway yet; its purchase must fire on payment success.
      if (order.payment === "cod") trackPurchase(order);
      setLastOrderNo(order.no);
      // Google needs an email to send its review survey; ours is optional.
      const email = order.customer.email.trim();
      setReviewOptIn(email ? { orderNo: order.no, email } : null);
      clearCart();
      router.push("/success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <h1 className="mb-9 font-display text-[clamp(38px,5vw,58px)] font-semibold">
        {t.checkoutTitle}
      </h1>
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-[repeat(auto-fit,minmax(330px,1fr))] items-start gap-10"
        >
          <CheckoutForm location={location} onLocationChange={setLocation} />
          <OrderSummaryPanel
            totals={totals}
            cartEmpty={items.length === 0}
            deliveryClosed={deliveryClosed}
            submitting={submitting}
          />
        </form>
      </FormProvider>
    </main>
  );
}
