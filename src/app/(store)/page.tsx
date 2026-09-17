import type { Metadata } from "next";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { BlogTeaser } from "@/components/store/home/blog-teaser";
import { CategoryCards } from "@/components/store/home/category-cards";
import { CustomCta } from "@/components/store/home/custom-cta";
import { FeaturedSection } from "@/components/store/home/featured-section";
import { HeroSection, Marquee } from "@/components/store/home/hero-section";
import { QuotesSection } from "@/components/store/home/quotes-section";
import { StorySection } from "@/components/store/home/story-section";
import {
  CATALOG_KEYS,
  getAllPosts,
  getCategories,
  getFeaturedProducts,
} from "@/lib/catalog-server";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [featured, categories, posts] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getAllPosts(),
  ]);

  return (
    <SwrFallback
      fallback={{
        [CATALOG_KEYS.featured]: featured,
        [CATALOG_KEYS.categories]: categories,
        [CATALOG_KEYS.posts]: posts,
      }}
    >
      <main>
        <HeroSection />
        <Marquee />
        <FeaturedSection />
        <CategoryCards />
        <StorySection />
        {/* <OfferBanner /> */}
        <BlogTeaser />
        <QuotesSection />
        <CustomCta />
      </main>
    </SwrFallback>
  );
}
