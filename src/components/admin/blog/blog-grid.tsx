"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import { mutate } from "swr";
import { useAllPosts } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import { useToastStore } from "@/stores/toast-store";

export function BlogGrid() {
  const posts = useAllPosts();
  const showToast = useToastStore((state) => state.showToast);

  const handleDelete = async (slug: string) => {
    try {
      await apiSend(`/api/posts/${slug}`, "DELETE");
      await mutate("/api/posts");
      showToast("Post deleted");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Delete failed");
    }
  };

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
          Blog posts
        </h1>
        <Button
          component={Link}
          href="/admin/blog/new"
          variant="contained"
          disableElevation
          sx={{ px: 3, py: 1.4 }}
        >
          + New post
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
        {posts.map((post) => (
          <div
            key={post.slug}
            className="flex flex-col overflow-hidden rounded-[20px] border border-line bg-paper"
          >
            <div className="aspect-video overflow-hidden bg-linen">
              <img
                src={post.img}
                alt={post.title.en}
                className="block h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 px-5 pb-5 pt-4.5">
              <div className="flex items-center gap-2.5 text-xs text-taupe">
                <Chip
                  label={post.tag.en}
                  size="small"
                  sx={{ bgcolor: "#F2EBDC", color: "#5B6688", fontWeight: 500 }}
                />
                <span>{post.date.en}</span>
              </div>
              <div className="font-display text-lg font-semibold leading-[1.3]">
                {post.title.en}
              </div>
              <div className="mt-auto flex items-center gap-1.5 pt-2">
                <Button
                  component={Link}
                  href={`/admin/blog/${post.slug}/edit`}
                  size="small"
                  variant="contained"
                  disableElevation
                  sx={{ px: 2 }}
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  sx={{ borderColor: "#DDD4C2" }}
                  onClick={() => handleDelete(post.slug)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
