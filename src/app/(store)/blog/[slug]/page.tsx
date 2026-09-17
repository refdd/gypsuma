import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { SwrFallback } from "@/components/providers/swr-fallback";
import { PostDetail } from "@/components/store/blog/post-detail";
import { CATALOG_KEYS, getAllPosts } from "@/lib/catalog-server";
import { prisma } from "@/lib/db";
import { toPostDto } from "@/lib/serializers";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

const getPost = cache(async (slug: string) => {
  try {
    const row = await prisma.post.findUnique({ where: { slug } });
    return row ? toPostDto(row) : null;
  } catch {
    return null;
  }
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

  const posts = await getAllPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.en,
    alternativeHeadline: post.title.ar,
    description: post.excerpt.en,
    image: post.img.startsWith("http") ? post.img : `${SITE_URL}${post.img}`,
    url: `${SITE_URL}/blog/${post.slug}`,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <SwrFallback fallback={{ [CATALOG_KEYS.posts]: posts }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PostDetail postSlug={slug} />
    </SwrFallback>
  );
}
