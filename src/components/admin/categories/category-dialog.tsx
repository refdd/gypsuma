"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { ImagePicker } from "@/components/admin/image-picker";
import { z } from "zod";
import { mutate } from "swr";
import { ADMIN_PRODUCTS_KEY } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { Category } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

const categoryFormSchema = z.object({
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().optional(),
  line: z.enum(["cast", "frames"]),
  descEn: z.string().trim().max(120, "Keep it under 120 characters."),
  descAr: z.string().trim().max(120, "Keep it under 120 characters."),
  img: z.string(),
  sortOrder: z.number({ error: "Enter a number." }).int().min(0).max(999),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryDialogProps {
  open: boolean;
  /** null creates a new category; otherwise edits the given one. */
  category: Category | null;
  onClose: () => void;
}

export function CategoryDialog({
  open,
  category,
  onClose,
}: CategoryDialogProps) {
  const showToast = useToastStore((state) => state.showToast);
  const editing = Boolean(category);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      nameEn: "",
      nameAr: "",
      line: "cast",
      descEn: "",
      descAr: "",
      img: "",
      sortOrder: 0,
    },
  });

  // Re-fill the form whenever the dialog opens for a different category.
  useEffect(() => {
    if (open) {
      reset({
        nameEn: category?.name.en ?? "",
        nameAr: category?.name.ar ?? "",
        line: category?.line ?? "cast",
        descEn: category?.desc.en ?? "",
        // The DTO falls back to English; only show a real Arabic value.
        descAr:
          category && category.desc.ar !== category.desc.en
            ? category.desc.ar
            : "",
        img: category?.img ?? "",
        sortOrder: category?.sortOrder ?? 0,
      });
    }
  }, [open, category, reset]);

  const onSubmit = async (values: CategoryFormValues) => {
    const body = { ...values, nameAr: values.nameAr ?? "" };
    try {
      if (category) {
        await apiSend(`/api/categories/${category.id}`, "PUT", body);
        showToast("Category updated ✓");
      } else {
        await apiSend("/api/categories", "POST", body);
        showToast("Category created ✓");
      }
      // Product labels embed the category name, so refresh both lists.
      await Promise.all([
        mutate("/api/categories"),
        mutate("/api/hero-slides"),
        mutate("/api/products"),
        mutate(ADMIN_PRODUCTS_KEY),
      ]);
      onClose();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {editing ? "Edit category" : "New category"}
        </DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            pt: "8px !important",
          }}
        >
          <TextField
            label="Name (English) *"
            placeholder="e.g. Wall Art"
            error={Boolean(errors.nameEn)}
            helperText={errors.nameEn?.message}
            {...register("nameEn")}
          />
          <TextField
            label="Name (Arabic)"
            placeholder="مثال: لوحات حائط"
            slotProps={{ htmlInput: { dir: "rtl" } }}
            {...register("nameAr")}
          />
          <Controller
            name="line"
            control={control}
            render={({ field }) => (
              <TextField
                select
                label="Product line"
                helperText="Frames get a picture-frame look on the homepage and frame-specific product defaults."
                {...field}
              >
                <MenuItem value="cast">Gypsum (cast pieces)</MenuItem>
                <MenuItem value="frames">Frames & wall art</MenuItem>
              </TextField>
            )}
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <TextField
              label="Card subtitle (English)"
              placeholder="e.g. Framed art for your walls"
              error={Boolean(errors.descEn)}
              helperText={errors.descEn?.message}
              {...register("descEn")}
            />
            <TextField
              label="Card subtitle (Arabic)"
              placeholder="مثال: لوحات مؤطرة لجدران بيتك"
              slotProps={{ htmlInput: { dir: "rtl" } }}
              error={Boolean(errors.descAr)}
              helperText={errors.descAr?.message}
              {...register("descAr")}
            />
          </div>
          <div>
            <div className="mb-1 text-[13.5px] font-medium text-coffee">
              Homepage card photo
            </div>
            <div className="mb-2.5 text-[12.5px] text-taupe">
              Categories with a photo are shown as cards on the homepage.
            </div>
            <Controller
              name="img"
              control={control}
              render={({ field }) => (
                <ImagePicker value={field.value} onChange={field.onChange} />
              )}
            />
          </div>
          <TextField
            type="number"
            label="Display order"
            helperText="Lower numbers come first in the shop and on the homepage."
            error={Boolean(errors.sortOrder)}
            slotProps={{ htmlInput: { min: 0, max: 999 } }}
            {...register("sortOrder", { valueAsNumber: true })}
          />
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
            {editing ? "Save changes" : "Create category"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
