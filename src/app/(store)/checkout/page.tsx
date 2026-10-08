import type { Metadata } from "next";
import { CheckoutContent } from "@/components/store/checkout/checkout-content";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your Gypsuma order — cash on delivery or card, delivered across Egypt.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/checkout" },
};

export default function CheckoutPage() {
  return <CheckoutContent />;
}
