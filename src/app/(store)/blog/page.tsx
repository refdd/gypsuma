import type { Metadata } from "next";
import { BlogContent } from "@/components/store/blog/blog-content";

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

export default function BlogPage() {
  return <BlogContent />;
}
