import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { AboutContent } from "@/components/store/about/about-content";
import { buildAboutJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us — Gypsum & Frames Studio in Cairo",
  description:
    "Gypsuma is a small gypsum and frames studio in Cairo. Every tray, vase and letter is cast and splattered by hand, and we make frames and wall art in the same warm palette.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Gypsuma — Gypsum & Frames Studio in Cairo",
    description:
      "Hand-cast gypsum pieces and framed wall art from our Cairo workshop.",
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
