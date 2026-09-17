"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { mutate } from "swr";
import { CustomTextEditor } from "@/components/admin/custom-text-editor";
import { ImagePicker } from "@/components/admin/image-picker";
import { apiSend } from "@/lib/api-client";
import { SLUG_HINT, slugify } from "@/lib/slug";
import { blogFormSchema, type BlogFormValues } from "@/lib/validation";
import type { Post } from "@/lib/types";
import { parasToHtml, todayLabel } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

interface BlogFormProps {
  /** When set, the form edits an existing custom post. */
  post?: Post;
}

export function BlogForm({ post }: BlogFormProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const editing = Boolean(post);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: {
      slug: post?.slug ?? "",
      titleEn: post?.title.en ?? "",
      titleAr: post?.title.ar ?? "",
      tag: post?.tag.en ?? "",
      date: post?.date.en ?? "",
      bodyEn: post ? parasToHtml(post.paras.en) : "",
      bodyAr: post ? parasToHtml(post.paras.ar) : "",
      img: post?.img ?? "/images/p03.png",
    },
  });

  // Auto-fill the slug from the English title until the admin types their own.
  // Editing an existing post keeps its slug unless changed on purpose.
  const [slugTouched, setSlugTouched] = useState(editing);
  const titleEn = useWatch({ control, name: "titleEn" });
  const slugValue = useWatch({ control, name: "slug" });
  useEffect(() => {
    if (slugTouched) return;
    setValue("slug", slugify(titleEn ?? ""), { shouldDirty: true });
  }, [titleEn, slugTouched, setValue]);

  const onSubmit = async (values: BlogFormValues) => {
    const date =
      values.date ||
      todayLabel({ month: "long", day: "numeric", year: "numeric" });
    const body = {
      slug: values.slug,
      titleEn: values.titleEn,
      titleAr: values.titleAr ?? "",
      tagEn: values.tag || "News",
      tagAr: values.tag || "أخبار",
      dateEn: date,
      dateAr: date,
      parasEn: values.bodyEn ? [values.bodyEn] : [],
      parasAr: values.bodyAr ? [values.bodyAr] : [],
      img: values.img,
    };
    try {
      if (editing && post) {
        await apiSend(`/api/posts/${post.slug}`, "PUT", body);
        showToast("Post updated ✓");
      } else {
        await apiSend("/api/posts", "POST", body);
        showToast("Post published ✓");
      }
      await mutate("/api/posts");
      router.push("/admin/blog");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <main className="max-w-[860px]">
      <Link href="/admin/blog" className="text-[13.5px] font-medium text-stone">
        ← Back to posts
      </Link>
      <h1 className="mt-3.5 font-display text-[34px] font-semibold">
        {editing ? "Edit blog post" : "New blog post"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 rounded-[20px] border border-line bg-paper p-5 sm:p-7.5"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
          <TextField
            label="Title (English) *"
            placeholder="e.g. Our new collection"
            error={Boolean(errors.titleEn)}
            helperText={errors.titleEn?.message}
            {...register("titleEn")}
          />
          <TextField
            label="Title (Arabic)"
            placeholder="مثال: مجموعتنا الجديدة"
            slotProps={{ htmlInput: { dir: "rtl" } }}
            {...register("titleAr")}
          />
          <div className="sm:col-span-2">
            <TextField
              fullWidth
              label="Slug (URL) *"
              placeholder="our-new-collection"
              error={Boolean(errors.slug)}
              helperText={
                errors.slug?.message ??
                `${SLUG_HINT} Page: /blog/${slugValue || "…"}`
              }
              slotProps={{
                htmlInput: { autoCapitalize: "off", spellCheck: false },
              }}
              {...register("slug", {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  // An emptied field hands control back to the auto-fill.
                  setSlugTouched(e.target.value.trim().length > 0);
                },
              })}
            />
          </div>
          <TextField label="Tag" placeholder="e.g. News" {...register("tag")} />
          <TextField
            label="Date label"
            placeholder="June 13, 2026"
            {...register("date")}
          />
          <div className="sm:col-span-2">
            <CustomTextEditor
              name="bodyEn"
              control={control}
              label="Body (English) *"
              placeholder="Write the post…"
            />
          </div>
          <div className="sm:col-span-2">
            <CustomTextEditor
              name="bodyAr"
              control={control}
              label="Body (Arabic)"
              dir="rtl"
              placeholder="اكتب المقال…"
            />
          </div>
          <div className="sm:col-span-2">
            <div className="mb-2.5 text-[13px] text-mocha">Cover photo</div>
            <Controller
              name="img"
              control={control}
              render={({ field }) => (
                <ImagePicker value={field.value} onChange={field.onChange} />
              )}
            />
          </div>
        </div>

        <div className="mt-6.5 flex gap-3">
          <Button
            type="submit"
            variant="contained"
            disableElevation
            disabled={isSubmitting}
            sx={{ px: 3.5, py: 1.5 }}
          >
            {editing ? "Save changes" : "Publish post"}
          </Button>
          <Button
            component={Link}
            href="/admin/blog"
            variant="outlined"
            sx={{ px: 3, py: 1.5, borderColor: "#D4CAB5", color: "#4A5578" }}
          >
            Cancel
          </Button>
        </div>
      </form>
    </main>
  );
}
