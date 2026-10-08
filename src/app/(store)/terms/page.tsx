import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { LegalPage } from "@/components/store/legal-page";
import { buildLegalJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Ordering, customization, production times, delivery, payment and returns at Gypsuma.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const lang = (await getSettingsSafe()).languages.default;
  return (
    <>
      <JsonLd
        data={buildLegalJsonLd({
          path: "/terms",
          name: "Terms & Conditions",
          description:
            "Ordering, customization, production times, delivery, payment and returns at Gypsuma.",
          crumbLabel: lang === "ar" ? "الشروط والأحكام" : "Terms & Conditions",
          lang,
        })}
      />
      <LegalPage kind="terms" />
    </>
  );
}
