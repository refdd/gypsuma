"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type {
  Category,
  HeroSlide,
  Order,
  Post,
  PostSummary,
  Product,
  WhatsappClickStats,
} from "@/lib/types";

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_POSTS: Post[] = [];
const EMPTY_POST_SUMMARIES: PostSummary[] = [];
const EMPTY_ORDERS: Order[] = [];
const EMPTY_CATEGORIES: Category[] = [];

/** Storefront catalog — active products only. */
export function useAllProducts(): Product[] {
  const { data } = useSWR<Product[]>("/api/products", fetcher);
  return data ?? EMPTY_PRODUCTS;
}

export function useProductsLoading(): boolean {
  const { isLoading } = useSWR<Product[]>("/api/products", fetcher);
  return isLoading;
}

/** Every product, active or not — admin screens only. */
export const ADMIN_PRODUCTS_KEY = "/api/products?scope=admin";

export function useAdminProducts(): Product[] {
  const { data } = useSWR<Product[]>(ADMIN_PRODUCTS_KEY, fetcher);
  return data ?? EMPTY_PRODUCTS;
}

/** Featured products for the homepage "Most loved pieces" section. */
export function useFeaturedProducts(): Product[] {
  const { data } = useSWR<Product[]>("/api/products/featured", fetcher);
  return data ?? EMPTY_PRODUCTS;
}

/** Posts without their bodies — storefront lists and cards. */
export function usePostSummaries(): PostSummary[] {
  const { data } = useSWR<PostSummary[]>("/api/posts?view=summary", fetcher);
  return data ?? EMPTY_POST_SUMMARIES;
}

/** One full post, body included. */
export function usePost(slug: string): Post | undefined {
  const { data } = useSWR<Post>(`/api/posts/${slug}`, fetcher);
  return data;
}

/** Every post with its body — admin screens only. */
export function useAllPosts(): Post[] {
  const { data } = useSWR<Post[]>("/api/posts", fetcher);
  return data ?? EMPTY_POSTS;
}

export function useCategories(): Category[] {
  const { data } = useSWR<Category[]>("/api/categories", fetcher);
  return data ?? EMPTY_CATEGORIES;
}

export function useOrders(): { orders: Order[]; isLoading: boolean } {
  const { data, isLoading } = useSWR<Order[]>("/api/orders", fetcher);
  return { orders: data ?? EMPTY_ORDERS, isLoading };
}

/** "Order on WhatsApp" clicks — admin screens only. */
export function useWhatsappClickStats(): WhatsappClickStats | undefined {
  const { data } = useSWR<WhatsappClickStats>("/api/whatsapp-clicks", fetcher);
  return data;
}

const EMPTY_SLIDES: HeroSlide[] = [];

/** Active hero slides for the homepage slider. */
export function useHeroSlides(): HeroSlide[] {
  const { data } = useSWR<HeroSlide[]>("/api/hero-slides", fetcher);
  return data ?? EMPTY_SLIDES;
}

/** Every hero slide, hidden ones included — admin screens only. */
export const ADMIN_SLIDES_KEY = "/api/hero-slides?scope=admin";

export function useAdminHeroSlides(): {
  slides: HeroSlide[];
  isLoading: boolean;
} {
  const { data, isLoading } = useSWR<HeroSlide[]>(ADMIN_SLIDES_KEY, fetcher);
  return { slides: data ?? EMPTY_SLIDES, isLoading };
}
