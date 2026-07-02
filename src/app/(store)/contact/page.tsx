import type { Metadata } from "next";
import { ContactContent } from "@/components/store/contact/contact-content";
import { PHONE_DISPLAY } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contact Us — Orders, Custom Pieces & Wholesale",
  description: `Talk to Gypsuma about custom orders, wholesale or any question — call or WhatsApp ${PHONE_DISPLAY}, email us, or send a message. We usually reply within hours.`,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Gypsuma",
    description: `Custom orders, wholesale and questions — call or WhatsApp ${PHONE_DISPLAY}.`,
    url: "/contact",
  },
};

export default function ContactPage() {
  return <ContactContent />;
}
