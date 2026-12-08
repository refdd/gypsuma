import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { LegalPage } from "@/components/store/legal-page";
import { buildLegalJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Gypsuma collects, uses and protects your data when you shop with us.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const lang = (await getSettingsSafe()).languages.default;
  return (
    <>
      <JsonLd
        data={buildLegalJsonLd({
          path: "/privacy",
          name: "Privacy Policy",
          description:
            "How Gypsuma collects, uses and protects your personal information.",
          crumbLabel: lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy",
          lang,
        })}
      />
      <LegalPage kind="privacy" />
    </>
  );
}
