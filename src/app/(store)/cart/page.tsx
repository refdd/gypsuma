import type { Metadata } from "next";
import { CartContent } from "@/components/store/cart/cart-content";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review the handmade gypsum pieces in your Gypsuma cart.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/cart" },
};

export default function CartPage() {
  return <CartContent />;
}
