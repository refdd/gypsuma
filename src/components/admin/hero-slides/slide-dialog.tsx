"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { z } from "zod";
import { mutate } from "swr";
import { ImagePicker } from "@/components/admin/image-picker";
import { ADMIN_SLIDES_KEY, useCategories } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { HeroSlide } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

/** Select value for "no category — use the custom link". */
const CUSTOM_LINK = "__link";

const slideFormSchema = z
  .object({
    titleEn: z.string().trim().min(1, "English title is required.").max(90),
    titleAr: z.string().trim().max(90),
    descEn: z.string().trim().max(240, "Keep it under 240 characters."),
    descAr: z.string().trim().max(240, "Keep it under 240 characters."),
    ctaEn: z.string().trim().max(30),
    ctaAr: z.string().trim().max(30),
    img: z.string().min(1, "Pick a slide photo."),
    target: z.string(),
    href: z.string().trim(),
    sortOrder: z.number({ error: "Enter a number." }).int().min(0).max(999),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (
      v.target === CUSTOM_LINK &&
      v.href !== "" &&
      !/^\/(?!\/)\S*$/.test(v.href) &&
      !/^https?:\/\/\S+$/i.test(v.href)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["href"],
        message: "Start with / for a page on this site, or https:// for another site.",
      });
    }
  });

type SlideFormValues = z.infer<typeof slideFormSchema>;

interface SlideDialogProps {
  open: boolean;
  /** null creates a new slide; otherwise edits the given one. */
  slide: HeroSlide | null;
  /** Suggested order for a new slide (after the last one). */
  nextOrder: number;
  onClose: () => void;
}

/** The DTO falls back to English for empty Arabic; show only real values. */
const arOnly = (en: string, ar: string) => (ar !== en ? ar : "");

export function SlideDialog({ open, slide, nextOrder, onClose }: SlideDialogProps) {
  const showToast = useToastStore((state) => state.showToast);
  const categories = useCategories();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SlideFormValues>({ resolver: zodResolver(slideFormSchema) });

  useEffect(() => {
    if (!open) return;
    reset({
      titleEn: slide?.title.en ?? "",
      titleAr: slide ? arOnly(slide.title.en, slide.title.ar) : "",
      descEn: slide?.desc.en ?? "",
      descAr: slide ? arOnly(slide.desc.en, slide.desc.ar) : "",
      ctaEn: slide?.cta.en ?? "",
      ctaAr: slide ? arOnly(slide.cta.en, slide.cta.ar) : "",
      img: slide?.img ?? "",
      target: slide?.category?.id ?? CUSTOM_LINK,
      href: slide?.href ?? "",
      sortOrder: slide?.sortOrder ?? nextOrder,
      isActive: slide?.isActive ?? true,
    });
  }, [open, slide, nextOrder, reset]);

  const target = useWatch({ control, name: "target" });

  const onSubmit = async ({ target, ...values }: SlideFormValues) => {
    const body = {
      ...values,
      categoryId: target === CUSTOM_LINK ? null : target,
    };
    try {
      if (slide) {
        await apiSend(`/api/hero-slides/${slide.id}`, "PUT", body);
        showToast("Slide updated ✓");
      } else {
        await apiSend("/api/hero-slides", "POST", body);
        showToast("Slide created ✓");
      }
      await Promise.all([mutate(ADMIN_SLIDES_KEY), mutate("/api/hero-slides")]);
      onClose();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {slide ? "Edit slide" : "New slide"}
        </DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "8px !important" }}
        >
          <div>
            <div className="mb-2 text-[13.5px] font-medium text-coffee">
              Slide photo *
            </div>
            <Controller
              name="img"
              control={control}
              render={({ field }) => (
                <ImagePicker value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.img && (
              <div className="mt-1.5 text-[12.5px] text-[#C0392B]">
                {errors.img.message}
              </div>
            )}
            <div className="mt-1.5 text-[12.5px] text-taupe">
              Gypsum slides show the photo in a tall arch (portrait photos work
              best); frames slides hang it in a landscape picture frame.
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <TextField
              label="Title (English) *"
              error={Boolean(errors.titleEn)}
              helperText={errors.titleEn?.message}
              {...register("titleEn")}
            />
            <TextField
              label="Title (Arabic)"
              slotProps={{ htmlInput: { dir: "rtl" } }}
              {...register("titleAr")}
            />
            <TextField
              label="Description (English)"
              multiline
              minRows={3}
              error={Boolean(errors.descEn)}
              helperText={errors.descEn?.message}
              {...register("descEn")}
            />
            <TextField
              label="Description (Arabic)"
              multiline
              minRows={3}
              slotProps={{ htmlInput: { dir: "rtl" } }}
              error={Boolean(errors.descAr)}
              helperText={errors.descAr?.message}
              {...register("descAr")}
            />
            <TextField
              label="Button text (English)"
              placeholder="Shop now"
              {...register("ctaEn")}
            />
            <TextField
              label="Button text (Arabic)"
              placeholder="تسوّق الآن"
              slotProps={{ htmlInput: { dir: "rtl" } }}
              {...register("ctaAr")}
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Controller
              name="target"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Button opens"
                  helperText="A category opens the shop filtered to it."
                  {...field}
                  // Categories load over SWR; avoid an out-of-range value.
                  value={
                    field.value === CUSTOM_LINK ||
                    categories.some((c) => c.id === field.value)
                      ? field.value
                      : ""
                  }
                >
                  <MenuItem value={CUSTOM_LINK}>Custom link…</MenuItem>
                  {categories.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name.en}
                      {c.line === "frames" ? " · Frames" : ""}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            {target === CUSTOM_LINK && (
              <TextField
                label="Custom link"
                placeholder="/shop?line=frames"
                error={Boolean(errors.href)}
                helperText={
                  errors.href?.message ??
                  "e.g. /shop, /shop?line=frames, /about. Empty = /shop."
                }
                {...register("href")}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <TextField
              type="number"
              label="Display order"
              sx={{ width: 160 }}
              error={Boolean(errors.sortOrder)}
              slotProps={{ htmlInput: { min: 0, max: 999 } }}
              {...register("sortOrder", { valueAsNumber: true })}
            />
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(field.value)}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label="Show on the homepage"
                />
              )}
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} sx={{ color: "#4A5578" }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disableElevation
            disabled={isSubmitting}
            sx={{ px: 3 }}
          >
            {slide ? "Save changes" : "Create slide"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
