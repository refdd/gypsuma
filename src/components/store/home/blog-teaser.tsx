"use client";

import Link from "next/link";
import { FadeIn } from "@/components/store/fade-in";
import { PostCard } from "@/components/store/post-card";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { usePostSummaries } from "@/hooks/use-products";

export function BlogTeaser() {
  const { t } = useDictionary();
  const posts = usePostSummaries().slice(0, 3);

  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-10 pt-20">
      <FadeIn className="mb-9.5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <Kicker>{t.blogKicker}</Kicker>
          <h2 className="mt-2.5 font-display text-[clamp(32px,4vw,50px)] font-semibold leading-[1.1]">
            {t.blogTitle}
          </h2>
        </div>
        <Link
          href="/blog"
          className="border-b border-ink pb-[3px] text-[15px] font-medium text-ink"
        >
          {t.viewAllPosts}
        </Link>
      </FadeIn>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5.5">
        {posts.map((post, i) => (
          <FadeIn key={post.slug} delay={i * 0.08}>
            <PostCard post={post} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
