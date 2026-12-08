import type { PostSummary, Product } from "@/lib/types";

/** Words too common in this catalog to say anything about a match. */
const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "at",
  "decor",
  "for",
  "from",
  "gypsum",
  "gypsuma",
  "handmade",
  "home",
  "how",
  "in",
  "of",
  "on",
  "the",
  "to",
  "with",
  "your",
]);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 1 && !STOP_WORDS.has(word)),
  );
}

/**
 * Products a post is about, so the post can link to them. Posts have no
 * product relation in the DB, so this matches on shared words between the
 * post's slug/title and each product's slug/name; featured products fill
 * any remaining slots so every post links into the shop.
 */
export function relatedProductsForPost(
  post: PostSummary,
  products: Product[],
  limit = 4,
): Product[] {
  const postWords = tokens(`${post.slug} ${post.title.en}`);
  const scored = products
    .map((product) => {
      let score = 0;
      for (const word of tokens(`${product.slug} ${product.name.en}`)) {
        if (postWords.has(word)) score += 1;
      }
      return { product, score };
    })
    // One shared word ("vase", "tray") is too weak to call a match.
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);

  const picked = scored.slice(0, limit);
  for (const product of products) {
    if (picked.length >= limit) break;
    if (product.isFeatured && !picked.includes(product)) picked.push(product);
  }
  return picked;
}

/** Other posts to read next: same tag first, then the newest. */
export function relatedPosts(
  post: PostSummary,
  posts: PostSummary[],
  limit = 3,
): PostSummary[] {
  const others = posts
    .filter((other) => other.slug !== post.slug)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const sameTag = others.filter((other) => other.tag.en === post.tag.en);
  const rest = others.filter((other) => other.tag.en !== post.tag.en);
  return [...sameTag, ...rest].slice(0, limit);
}
