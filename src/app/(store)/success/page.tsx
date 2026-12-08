import type { Metadata } from "next";
import { SuccessContent } from "@/components/store/checkout/success-content";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Received",
  description: "Your Gypsuma order has been received — we have started preparing it.",
  robots: { index: false, follow: false },
};

export default function SuccessPage() {
  return <SuccessContent />;
}
