import type { Metadata } from "next";
import { ContactContent } from "@/components/store/contact/contact-content";
import { getSettingsSafe } from "@/lib/settings-server";

export async function generateMetadata(): Promise<Metadata> {
  const { phone, whatsapp } = (await getSettingsSafe()).contact;
  const number = whatsapp || phone;
  const reach = number ? `call or WhatsApp ${number}, email us,` : "email us";
  return {
    title: "Contact Us — Orders, Custom Pieces & Wholesale",
    description: `Talk to Gypsuma about custom orders, wholesale or any question — ${reach} or send a message. We usually reply within hours.`,
    alternates: { canonical: "/contact" },
    openGraph: {
      title: "Contact Gypsuma",
      description: number
        ? `Custom orders, wholesale and questions — call or WhatsApp ${number}.`
        : "Custom orders, wholesale and questions — we usually reply within hours.",
      url: "/contact",
    },
  };
}

export default function ContactPage() {
  return <ContactContent />;
}
