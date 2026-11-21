import { revalidatePath } from "next/cache";

/**
 * Product pages are cached (ISR) so crawlers get fast responses. Call this
 * after any admin change they display — products, categories — so the next
 * visit rebuilds them instead of waiting for the hourly refresh.
 */
export function revalidateProductPages() {
  revalidatePath("/product/[slug]", "page");
  // Post pages show product cards (name, price, photo) too.
  revalidatePostPages();
}

/** Post pages are cached the same way; call after any post change. */
export function revalidatePostPages() {
  revalidatePath("/blog/[slug]", "page");
}

/** Settings feed the root layout (language, contact, JSON-LD): refresh everything. */
export function revalidateAllPages() {
  revalidatePath("/", "layout");
}
