import type { Metadata } from "next";
import { JsonLd } from "@/components/store/json-ld";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { BlogTeaser } from "@/components/store/home/blog-teaser";
import { CategoryCards } from "@/components/store/home/category-cards";
import { CustomCta } from "@/components/store/home/custom-cta";
import { FeaturedSection } from "@/components/store/home/featured-section";
import { Marquee } from "@/components/store/home/hero-section";
import { HeroSlider } from "@/components/store/home/hero-slider";
import { LinesSection } from "@/components/store/home/lines-section";
import { QuotesSection } from "@/components/store/home/quotes-section";
import { StorySection } from "@/components/store/home/story-section";
import {
  CATALOG_KEYS,
  getCategories,
  getFeaturedProducts,
  getHeroSlides,
  getPostSummaries,
} from "@/lib/catalog-server";
import { buildHomeJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";

// Rendered per request; only product pages are cached (ISR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [slides, featured, categories, posts, settings] = await Promise.all([
    getHeroSlides(),
    getFeaturedProducts(),
    getCategories(),
    getPostSummaries(),
    getSettingsSafe(),
  ]);

  return (
    <SwrFallback
      fallback={{
        [CATALOG_KEYS.heroSlides]: slides,
        [CATALOG_KEYS.featured]: featured,
        [CATALOG_KEYS.categories]: categories,
        [CATALOG_KEYS.postSummaries]: posts,
      }}
    >
      <JsonLd data={buildHomeJsonLd(featured, settings.languages.default)} />
      <main>
        <HeroSlider />
        <Marquee />
        <FeaturedSection />
        <LinesSection />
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
