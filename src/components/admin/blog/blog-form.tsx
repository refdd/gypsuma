"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { mutate } from "swr";
import { ImagePicker } from "@/components/admin/image-picker";
import { apiSend } from "@/lib/api-client";
import { blogFormSchema, type BlogFormValues } from "@/lib/validation";
import { todayLabel } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

function toParas(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function BlogForm() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: {
      titleEn: "",
      titleAr: "",
      tag: "",
      date: "",
      bodyEn: "",
      bodyAr: "",
      img: "/images/p03.png",
    },
  });

  const onSubmit = async (values: BlogFormValues) => {
    const date =
      values.date ||
      todayLabel({ month: "long", day: "numeric", year: "numeric" });
    try {
      await apiSend("/api/posts", "POST", {
        titleEn: values.titleEn,
        titleAr: values.titleAr ?? "",
        tagEn: values.tag || "News",
        tagAr: values.tag || "أخبار",
        dateEn: date,
        dateAr: date,
        parasEn: toParas(values.bodyEn),
        parasAr: toParas(values.bodyAr ?? ""),
        img: values.img,
      });
      await mutate("/api/posts");
      showToast("Post published ✓");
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
        New blog post
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 rounded-[20px] border border-line bg-paper p-7.5"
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
          <TextField label="Tag" placeholder="e.g. News" {...register("tag")} />
          <TextField
            label="Date label"
            placeholder="June 13, 2026"
            {...register("date")}
          />
          <TextField
            label="Body (English) * — one paragraph per line"
            placeholder="Write the post…"
            multiline
            rows={6}
            className="sm:col-span-2"
            error={Boolean(errors.bodyEn)}
            helperText={errors.bodyEn?.message}
            {...register("bodyEn")}
          />
          <TextField
            label="Body (Arabic) — one paragraph per line"
            placeholder="اكتب المقال…"
            multiline
            rows={6}
            className="sm:col-span-2"
            slotProps={{ htmlInput: { dir: "rtl" } }}
            {...register("bodyAr")}
          />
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
            Publish post
          </Button>
          <Button
            component={Link}
            href="/admin/blog"
            variant="outlined"
            sx={{ px: 3, py: 1.5, borderColor: "#DCCFBC", color: "#5B5247" }}
          >
            Cancel
          </Button>
        </div>
      </form>
    </main>
  );
}
