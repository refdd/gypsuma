import type { Metadata } from "next";
import { BlogTeaser } from "@/components/store/home/blog-teaser";
import { CategoryCards } from "@/components/store/home/category-cards";
import { CustomCta } from "@/components/store/home/custom-cta";
import { FeaturedSection } from "@/components/store/home/featured-section";
import { HeroSection, Marquee } from "@/components/store/home/hero-section";
import { OfferBanner } from "@/components/store/home/offer-banner";
import { QuotesSection } from "@/components/store/home/quotes-section";
import { StorySection } from "@/components/store/home/story-section";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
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
  );
}
