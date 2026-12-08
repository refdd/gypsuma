"use client";

import Link from "next/link";
import { PostCard } from "@/components/store/post-card";
import { ProductGrid } from "@/components/store/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/hooks/use-dictionary";
import { usePost } from "@/hooks/use-products";
import type { PostSummary, Product } from "@/lib/types";
import { looksLikeHtml } from "@/lib/utils";

export function PostDetail({
  postSlug,
  relatedProducts,
  morePosts,
}: {
  postSlug: string;
  /** Pieces the post is about — picked on the server. */
  relatedProducts: Product[];
  morePosts: PostSummary[];
}) {
  const { lang, t } = useDictionary();
  const post = usePost(postSlug);

  // Post still loading — render nothing yet.
  if (!post) return <main className="min-h-[60vh]" />;

  return (
    <main className="mx-auto max-w-[800px] px-6 pb-25 pt-12.5">
      <Link
        href="/blog"
        className="mb-6.5 inline-block text-sm font-medium text-stone transition-colors hover:text-ink"
      >
        {t.postBack}
      </Link>

      <div className="flex gap-3 text-[12.5px] uppercase tracking-[0.1em] text-taupe">
        <span>{post.tag[lang]}</span>
        <span>·</span>
        <span>{post.date[lang]}</span>
      </div>
      <h1 className="mt-3.5 text-balance font-display text-[clamp(34px,5vw,56px)] font-semibold leading-[1.12]">
        {post.title[lang]}
      </h1>
      <img
        src={post.img}
        alt={post.title[lang]}
        className="mt-8 block aspect-video w-full rounded-3xl bg-linen object-cover"
      />

      <div className="rich-content mt-9 text-[17px] leading-[1.9] text-ink-soft">
        {post.paras[lang].map((para, i) =>
          looksLikeHtml(para) ? (
            <div key={i} dangerouslySetInnerHTML={{ __html: para }} />
          ) : (
            <p key={i} className="mb-5.5 text-pretty">
              {para}
            </p>
          ),
        )}
      </div>

      <div className="mt-12.5 rounded-[22px] border border-line-soft bg-paper/60 p-7.5 text-center">
        <div className="font-display text-2xl font-semibold">
          {t.postCtaTitle}
        </div>
        <Link
          href="/shop"
          className={`${buttonVariants({ variant: "primary", size: "md" })} mt-4`}
        >
          {t.heroCta}
        </Link>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6.5 font-display text-[clamp(24px,3vw,32px)] font-semibold">
            {t.postProductsTitle}
          </h2>
          <ProductGrid
            products={relatedProducts}
            mobile="slider"
            className="lg:grid-cols-4"
          />
        </section>
      )}

      {morePosts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6.5 font-display text-[clamp(24px,3vw,32px)] font-semibold">
            {t.postMoreTitle}
          </h2>
          <div className="grid gap-5.5 sm:grid-cols-3">
            {morePosts.map((other) => (
              <PostCard key={other.slug} post={other} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
