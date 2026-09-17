import type { Metadata } from "next";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { BlogContent } from "@/components/store/blog/blog-content";
import { CATALOG_KEYS, getAllPosts } from "@/lib/catalog-server";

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
  const posts = await getAllPosts();
  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.posts]: posts }}>
      <BlogContent />
    </SwrFallback>
  );
}
