"use client";

import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { Product } from "@/lib/types";
import { ProductForm } from "./product-form";

export function EditProductContent({ productSlug }: { productSlug: string }) {
  const {
    data: product,
    error,
    isLoading,
  } = useSWR<Product>(`/api/products/${productSlug}`, fetcher);

  if (isLoading) return null;

  if (error || !product || product.builtin) {
    return (
      <main className="max-w-[860px]">
        <h1 className="font-display text-[34px] font-semibold">
          Product not found
        </h1>
        <p className="mt-3 text-stone">
          Only custom products can be edited.{" "}
          <Link href="/admin/products" className="text-clay underline">
            Back to products
          </Link>
        </p>
      </main>
    );
  }

  return <ProductForm key={product.slug} product={product} />;
}
