"use client";

import Link from "next/link";
import { useDictionary } from "@/hooks/use-dictionary";
import type { PostSummary } from "@/lib/types";

export function PostCard({
  post,
  showReadMore = false,
}: {
  post: PostSummary;
  showReadMore?: boolean;
}) {
  const { lang, t } = useDictionary();

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="block overflow-hidden rounded-[22px] border border-line bg-paper transition-all duration-350 hover:-translate-y-[5px] hover:shadow-[0_24px_48px_rgba(36,46,82,0.10)]"
    >
      <div className="aspect-[16/10] overflow-hidden bg-linen">
        <img
          src={post.img}
          alt={post.title[lang]}
          className="block h-full w-full object-cover"
        />
      </div>
      <div className="px-5.5 pb-6 pt-5">
        <div className="flex gap-3 text-xs uppercase tracking-[0.1em] text-taupe">
          <span>{post.tag[lang]}</span>
          <span>·</span>
          <span>{post.date[lang]}</span>
        </div>
        <div className="mt-2.5 font-display text-[22px] font-semibold leading-[1.25]">
          {post.title[lang]}
        </div>
        <div className="mt-2 text-[14.5px] leading-[1.65] text-mocha">
          {post.excerpt[lang]}
        </div>
        {showReadMore && (
          <div className="mt-3.5 text-sm font-medium text-clay">
            {t.readPost}
          </div>
        )}
      </div>
    </Link>
  );
}
