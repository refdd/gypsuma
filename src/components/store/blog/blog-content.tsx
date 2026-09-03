"use client";

import Link from "next/link";
import { PostCard } from "@/components/store/post-card";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { useAllPosts } from "@/hooks/use-products";

export function BlogContent() {
  const { t } = useDictionary();
  const posts = useAllPosts();

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-25 pt-16">
      <Kicker>{t.blogKicker}</Kicker>
      <h1 className="mt-3 font-display text-[clamp(38px,5vw,62px)] font-semibold leading-[1.08]">
        {t.blogPageTitle}
      </h1>
      <p className="mb-11 mt-3.5 max-w-[520px] leading-[1.7] text-coffee">
        {t.blogPageSub}
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(290px,1fr))] gap-5.5">
        {posts.map((post) => (
          <div key={post.slug} className="relative">
            <Link
              href={`/admin/blog/${post.slug}/edit`}
              className="absolute right-3 top-3 z-10 rounded-full bg-ink/85 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur-sm transition-colors hover:bg-ink"
            >
              Edit
            </Link>
            <PostCard post={post} showReadMore />
          </div>
        ))}
      </div>
    </main>
  );
}
