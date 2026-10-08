import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { AboutContent } from "@/components/store/about/about-content";
import { buildAboutJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us — Handmade Gypsum Studio in Cairo",
  description:
    "Gypsuma is a small handmade gypsum studio in Cairo. Every tray, vase and letter is mixed, cast, sanded and splattered by hand — in small batches, never on a production line.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Gypsuma — Handmade Gypsum Studio in Cairo",
    description:
      "Every piece is mixed, cast, sanded and splattered by hand in our Cairo workshop.",
    url: "/about",
  },
};

export default async function AboutPage() {
  const settings = await getSettingsSafe();
  return (
    <>
      <JsonLd data={buildAboutJsonLd(settings.languages.default)} />
      <AboutContent />
    </>
  );
}
