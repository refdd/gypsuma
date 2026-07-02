import type { Metadata } from "next";
import { SuccessContent } from "@/components/store/checkout/success-content";

export const metadata: Metadata = {
  title: "Order Received",
  description: "Your Gypsuma order has been received — we have started casting.",
  robots: { index: false, follow: false },
};

export default function SuccessPage() {
  return <SuccessContent />;
}
