import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { ContactContent } from "@/components/store/contact/contact-content";
import { buildContactJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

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

export default async function ContactPage() {
  const settings = await getSettingsSafe();
  return (
    <>
      <JsonLd data={buildContactJsonLd(settings.languages.default)} />
      <ContactContent />
    </>
  );
}
