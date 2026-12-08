import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { BlogContent } from "@/components/store/blog/blog-content";
import { CATALOG_KEYS, getPostSummaries } from "@/lib/catalog-server";
import { buildBlogJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Gypsuma Journal — Workshop Stories & Care Guides",
  description:
    "Workshop stories, styling ideas and care guides for handmade gypsum décor, from the Gypsuma studio in Cairo.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "The Gypsuma Journal",
    description:
      "Workshop stories, styling ideas and care guides for handmade gypsum décor.",
    url: "/blog",
  },
};

export default async function BlogPage() {
  const [posts, settings] = await Promise.all([
    getPostSummaries(),
    getSettingsSafe(),
  ]);
  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.postSummaries]: posts }}>
      <JsonLd data={buildBlogJsonLd(posts, settings.languages.default)} />
      <BlogContent />
    </SwrFallback>
  );
}
