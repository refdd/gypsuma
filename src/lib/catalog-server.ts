import { cache } from "react";
import { prisma } from "@/lib/db";
import { toCategoryDto, toPostDto, toProductDto } from "@/lib/serializers";
import type { Category, Post, Product } from "@/lib/types";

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
      include: { category: true },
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
      include: { category: true },
    });
    return rows.map(toProductDto);
  } catch (error) {
    console.error("getFeaturedProducts failed:", error);
    return [];
  }
});

export const getAllPosts = cache(async (): Promise<Post[]> => {
  try {
    const rows = await prisma.post.findMany({ orderBy: { createdAt: "asc" } });
    return rows.map(toPostDto);
  } catch (error) {
    console.error("getAllPosts failed:", error);
    return [];
  }
});

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const rows = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return rows.map(toCategoryDto);
  } catch (error) {
    console.error("getCategories failed:", error);
    return [];
  }
});

/** SWR keys the storefront hooks use — keep in sync with `use-products.ts`. */
export const CATALOG_KEYS = {
  products: "/api/products",
  featured: "/api/products/featured",
  posts: "/api/posts",
  categories: "/api/categories",
} as const;
