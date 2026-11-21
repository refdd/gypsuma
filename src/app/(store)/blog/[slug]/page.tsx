import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { JsonLd } from "@/components/store/json-ld";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { PostDetail } from "@/components/store/blog/post-detail";
import {
  CATALOG_KEYS,
  getAllProducts,
  getPostSummaries,
} from "@/lib/catalog-server";
import { relatedPosts, relatedProductsForPost } from "@/lib/related";
import { buildPostJsonLd } from "@/lib/schema";
import { getSettingsSafe } from "@/lib/settings-server";
import { prisma } from "@/lib/db";
import { toPostDto } from "@/lib/serializers";
import { SITE_NAME } from "@/lib/seo";

// Cached (ISR) like product pages so crawlers get fast, static responses.
// Pages build on first visit, refresh hourly, and admin edits revalidate them.
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

// DB errors throw rather than return null: a failed regeneration keeps
// serving the last good page instead of caching a 404.
const getPost = cache(async (slug: string) => {
  const row = await prisma.post.findUnique({ where: { slug } });
  return row ? toPostDto(row) : null;
});

/** Old links used the DB id — resolve it so they land on the slug URL. */
const getLegacySlug = cache(async (id: string) => {
  try {
    const row = await prisma.post.findUnique({
      where: { id },
      select: { slug: true },
    });
    return row?.slug ?? null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return {
      title: "Post not found",
      robots: { index: false, follow: false },
    };
  }

  const title = post.title.en;
  const description = post.excerpt.en;
  return {
    title,
    description,
    keywords: [post.tag.en, post.title.en, post.title.ar, SITE_NAME],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `/blog/${post.slug}`,
      images: [{ url: post.img, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [post.img],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    const legacySlug = await getLegacySlug(slug);
    if (legacySlug) permanentRedirect(`/blog/${legacySlug}`);
    // Unknown slug: a real 404, not the first post (avoids soft-404s).
    notFound();
  }

  // Only this post's body ships with the page; the related links below need
  // just card data.
  const [posts, products, settings] = await Promise.all([
    getPostSummaries(),
    getAllProducts(),
    getSettingsSafe(),
  ]);
  const lang = settings.languages.default;

  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.post(post.slug)]: post }}>
      <JsonLd data={buildPostJsonLd(post, lang)} />
      <PostDetail
        postSlug={post.slug}
        relatedProducts={relatedProductsForPost(post, products)}
        morePosts={relatedPosts(post, posts)}
      />
    </SwrFallback>
  );
}
