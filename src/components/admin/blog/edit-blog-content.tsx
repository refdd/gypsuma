"use client";

import Link from "next/link";
import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { Post } from "@/lib/types";
import { BlogForm } from "./blog-form";

export function EditBlogContent({ postId }: { postId: string }) {
  const { data: post, error, isLoading } = useSWR<Post>(
    `/api/posts/${postId}`,
    fetcher,
  );

  if (isLoading) return null;

  if (error || !post) {
    return (
      <main className="max-w-[860px]">
        <h1 className="font-display text-[34px] font-semibold">
          Post not found
        </h1>
        <p className="mt-3 text-stone">
          We couldn&apos;t find that post.{" "}
          <Link href="/admin/blog" className="text-clay underline">
            Back to posts
          </Link>
        </p>
      </main>
    );
  }

  return <BlogForm key={post.id} post={post} />;
}
