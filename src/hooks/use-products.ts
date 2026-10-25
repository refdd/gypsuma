"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { Category, Order, Post, Product } from "@/lib/types";

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_POSTS: Post[] = [];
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
