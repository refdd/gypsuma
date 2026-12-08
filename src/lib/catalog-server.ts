import { cache } from "react";
import { prisma } from "@/lib/db";
import {
  POST_SUMMARY_SELECT,
  CATEGORY_ORDER,
  PRODUCT_INCLUDE,
  HERO_SLIDE_ORDER,
  toCategoryDto,
  toHeroSlideDto,
  toPostSummaryDto,
  toProductDto,
} from "@/lib/serializers";
import type { Category, HeroSlide, PostSummary, Product } from "@/lib/types";

/**
 * Server-side catalog loaders for pages. They return the same shapes as the
 * public API routes so a page can seed SWR (see `SwrFallback`) and the HTML
 * arrives fully rendered for crawlers, while the client keeps revalidating.
 * Each swallows DB errors and returns [] so a page still renders.
 */

export const getAllProducts = cache(async (): Promise<Product[]> => {
  try {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: PRODUCT_INCLUDE,
    });
    return rows.map(toProductDto);
  } catch (error) {
    console.error("getAllProducts failed:", error);
    return [];
  }
});

export const getFeaturedProducts = cache(async (): Promise<Product[]> => {
  try {
    const rows = await prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      orderBy: { createdAt: "asc" },
      include: PRODUCT_INCLUDE,
    });
    return rows.map(toProductDto);
  } catch (error) {
    console.error("getFeaturedProducts failed:", error);
    return [];
  }
});

/**
 * Every post without its body. Lists and cards never show the body, and
 * shipping it for every post made each blog page several hundred KB.
 */
export const getPostSummaries = cache(async (): Promise<PostSummary[]> => {
  try {
    const rows = await prisma.post.findMany({
      orderBy: { createdAt: "asc" },
      select: POST_SUMMARY_SELECT,
    });
    return rows.map(toPostSummaryDto);
  } catch (error) {
    console.error("getPostSummaries failed:", error);
    return [];
  }
});

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const rows = await prisma.category.findMany({
      orderBy: CATEGORY_ORDER,
      include: { _count: { select: { products: true } } },
    });
    return rows.map(toCategoryDto);
  } catch (error) {
    console.error("getCategories failed:", error);
    return [];
  }
});

/** Active hero slides, in display order. */
export const getHeroSlides = cache(async (): Promise<HeroSlide[]> => {
  try {
    const rows = await prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: HERO_SLIDE_ORDER,
      include: { category: true },
    });
    return rows.map(toHeroSlideDto);
  } catch (error) {
    console.error("getHeroSlides failed:", error);
    return [];
  }
});

/** SWR keys the storefront hooks use — keep in sync with `use-products.ts`. */
export const CATALOG_KEYS = {
  products: "/api/products",
  featured: "/api/products/featured",
  postSummaries: "/api/posts?view=summary",
  post: (slug: string) => `/api/posts/${slug}`,
  categories: "/api/categories",
  heroSlides: "/api/hero-slides",
} as const;
