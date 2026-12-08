"use client";

import { PostCard } from "@/components/store/post-card";
import { Kicker } from "@/components/ui/kicker";
import { useDictionary } from "@/hooks/use-dictionary";
import { usePostSummaries } from "@/hooks/use-products";

export function BlogContent() {
  const { t } = useDictionary();
  const posts = usePostSummaries();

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
          <PostCard key={post.slug} post={post} showReadMore />
        ))}
      </div>
    </main>
  );
}
