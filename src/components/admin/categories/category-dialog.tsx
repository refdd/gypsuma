"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { z } from "zod";
import { mutate } from "swr";
import { ADMIN_PRODUCTS_KEY } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import type { Category } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

const categoryFormSchema = z.object({
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().optional(),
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
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { nameEn: "", nameAr: "" },
  });

  // Re-fill the form whenever the dialog opens for a different category.
  useEffect(() => {
    if (open) {
      reset({
        nameEn: category?.name.en ?? "",
        nameAr: category?.name.ar ?? "",
      });
    }
  }, [open, category, reset]);

  const onSubmit = async (values: CategoryFormValues) => {
    const body = { nameEn: values.nameEn, nameAr: values.nameAr ?? "" };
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
        mutate("/api/products"),
        mutate(ADMIN_PRODUCTS_KEY),
      ]);
      onClose();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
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
