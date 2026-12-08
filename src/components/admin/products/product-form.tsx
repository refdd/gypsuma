"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { mutate } from "swr";
import { CustomTextEditor } from "@/components/admin/custom-text-editor";
import { ImagePicker } from "@/components/admin/image-picker";
import { VariantsEditor } from "./variants-editor";
import { ADMIN_PRODUCTS_KEY, useCategories } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import { SLUG_HINT, slugify } from "@/lib/slug";
import { productFormSchema, type ProductFormValues } from "@/lib/validation";
import type { Product } from "@/lib/types";
import { useToastStore } from "@/stores/toast-store";

/** The four spec rows, bound to the matching EN/AR form fields. */
const SPEC_ROWS = [
  {
    label: "Material",
    en: "materialEn",
    ar: "materialAr",
    placeholderEn: "Natural gypsum stone, hand-cast",
    placeholderAr: "حجر جبس طبيعي، مصبوب يدويًا",
  },
  {
    label: "Finish",
    en: "finishEn",
    ar: "finishAr",
    placeholderEn: "Hand-painted splatter, matte seal",
    placeholderAr: "سبلاش مرسوم يدويًا، عازل مطفي",
  },
  {
    label: "Care",
    en: "careEn",
    ar: "careAr",
    placeholderEn: "Dry cloth only · dried flowers",
    placeholderAr: "قماشة جافة فقط · ورد مجفف",
  },
  {
    label: "Delivery",
    en: "deliveryEn",
    ar: "deliveryAr",
    placeholderEn: "3–7 days across Egypt",
    placeholderAr: "٣–٧ أيام لكل مصر",
  },
] as const satisfies {
  label: string;
  en: keyof ProductFormValues;
  ar: keyof ProductFormValues;
  placeholderEn: string;
  placeholderAr: string;
}[];

/** Frames reuse the same four columns with frame-appropriate labels. */
const FRAME_SPEC_OVERRIDES: Record<
  (typeof SPEC_ROWS)[number]["label"],
  { label: string; placeholderEn: string; placeholderAr: string }
> = {
  Material: {
    label: "Material",
    placeholderEn: "Framed canvas print, wooden frame",
    placeholderAr: "طباعة كانفاس مؤطرة، برواز خشب",
  },
  Finish: {
    label: "Size",
    placeholderEn: "60 × 90 cm",
    placeholderAr: "٦٠ × ٩٠ سم",
  },
  Care: {
    label: "Care",
    placeholderEn: "Dust with a soft, dry cloth",
    placeholderAr: "تُمسح بقماشة ناعمة جافة",
  },
  Delivery: {
    label: "Delivery",
    placeholderEn: "3–7 days across Egypt",
    placeholderAr: "٣–٧ أيام لكل مصر",
  },
};

interface ProductFormProps {
  /** When set, the form edits an existing custom product. */
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const categories = useCategories();
  const editing = Boolean(product);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      slug: product?.slug ?? "",
      nameEn: product?.name.en ?? "",
      nameAr: product?.name.ar ?? "",
      price: product?.price,
      hasVariants: (product?.variants.length ?? 0) > 0,
      variants:
        product?.variants.map((v) => ({
          id: v.id,
          labelEn: v.label.en,
          // The DTO falls back to English; only show a real Arabic label.
          labelAr: v.label.ar !== v.label.en ? v.label.ar : "",
          price: v.price,
        })) ?? [],
      categoryId: product?.categoryId ?? "names",
      descEn: product?.desc.en ?? "",
      descAr: product?.desc.ar ?? "",
      img: product?.img ?? "",
      gallery: product?.gallery ?? [],
      customizable: product?.customizable ?? false,
      isFeatured: product?.isFeatured ?? false,
      materialEn: product?.specs.material.en ?? "",
      materialAr: product?.specs.material.ar ?? "",
      finishEn: product?.specs.finish.en ?? "",
      finishAr: product?.specs.finish.ar ?? "",
      careEn: product?.specs.care.en ?? "",
      careAr: product?.specs.care.ar ?? "",
      deliveryEn: product?.specs.delivery.en ?? "",
      deliveryAr: product?.specs.delivery.ar ?? "",
    },
  });

  // Auto-fill the slug from the English name until the admin types their own.
  // Editing an existing product keeps its slug unless changed on purpose.
  const [slugTouched, setSlugTouched] = useState(editing);
  const nameEn = useWatch({ control, name: "nameEn" });
  const slugValue = useWatch({ control, name: "slug" });
  const categoryIdValue = useWatch({ control, name: "categoryId" });
  const hasVariants = useWatch({ control, name: "hasVariants" });
  const isFrame =
    categories.find((c) => c.id === categoryIdValue)?.line === "frames";
  const specRows = SPEC_ROWS.map((row) =>
    isFrame ? { ...row, ...FRAME_SPEC_OVERRIDES[row.label] } : row,
  );
  useEffect(() => {
    if (slugTouched) return;
    setValue("slug", slugify(nameEn ?? ""), { shouldDirty: true });
  }, [nameEn, slugTouched, setValue]);

  const onSubmit = async (values: ProductFormValues) => {
    const variants = values.hasVariants
      ? values.variants.map((v) => ({
          ...(v.id ? { id: v.id } : {}),
          labelEn: v.labelEn,
          labelAr: v.labelAr ?? "",
          price: v.price,
        }))
      : [];
    const body = {
      slug: values.slug,
      nameEn: values.nameEn,
      nameAr: values.nameAr ?? "",
      // With sizes the server stores the cheapest as the "from" price.
      price: variants.length
        ? Math.min(...variants.map((v) => v.price))
        : values.price,
      variants,
      categoryId: values.categoryId,
      descEn: values.descEn ?? "",
      descAr: values.descAr ?? "",
      img: values.img,
      gallery: values.gallery,
      customizable: values.customizable,
      isFeatured: values.isFeatured,
      materialEn: values.materialEn ?? "",
      materialAr: values.materialAr ?? "",
      finishEn: values.finishEn ?? "",
      finishAr: values.finishAr ?? "",
      careEn: values.careEn ?? "",
      careAr: values.careAr ?? "",
      deliveryEn: values.deliveryEn ?? "",
      deliveryAr: values.deliveryAr ?? "",
    };
    try {
      if (editing && product) {
        await apiSend(`/api/products/${product.slug}`, "PUT", body);
        showToast("Product updated ✓");
      } else {
        await apiSend("/api/products", "POST", body);
        showToast("Product published to the store ✓");
      }
      await Promise.all([mutate("/api/products"), mutate(ADMIN_PRODUCTS_KEY)]);
      router.push("/admin/products");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <main className="max-w-[860px]">
      <Link
        href="/admin/products"
        className="text-[13.5px] font-medium text-stone"
      >
        ← Back to products
      </Link>
      <h1 className="mt-3.5 font-display text-[34px] font-semibold">
        {editing ? "Edit product" : "New product"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 rounded-[20px] border border-line bg-paper p-5 sm:p-7.5"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
          <TextField
            label="Name (English) *"
            placeholder="e.g. Heart Name Tray"
            error={Boolean(errors.nameEn)}
            helperText={errors.nameEn?.message}
            {...register("nameEn")}
          />
          <TextField
            label="Name (Arabic)"
            placeholder="مثال: صينية قلب بالاسم"
            slotProps={{ htmlInput: { dir: "rtl" } }}
            {...register("nameAr")}
          />
          <div className="sm:col-span-2">
            <TextField
              fullWidth
              label="Slug (URL) *"
              placeholder="heart-name-tray"
              error={Boolean(errors.slug)}
              helperText={
                errors.slug?.message ??
                `${SLUG_HINT} Page: /product/${slugValue || "…"}`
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
          <TextField
            label={hasVariants ? "Price (EGP)" : "Price (EGP) *"}
            placeholder={hasVariants ? "Set per size below" : "950"}
            disabled={hasVariants}
            slotProps={{ htmlInput: { inputMode: "numeric" } }}
            error={!hasVariants && Boolean(errors.price)}
            helperText={
              hasVariants
                ? "Each size has its own price — see Sizes & prices."
                : errors.price?.message
            }
            {...register("price", { valueAsNumber: true })}
          />
          <Controller
            name="categoryId"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                select
                label="Category"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                {...field}
                // Categories load over SWR; showing a value before its
                // <MenuItem> exists makes MUI warn about an out-of-range value.
                value={
                  categories.some((c) => c.id === field.value)
                    ? field.value
                    : ""
                }
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name.en}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <div className="sm:col-span-2">
            <CustomTextEditor
              name="descEn"
              control={control}
              label="Description (English)"
              placeholder={isFrame ? "Framed wall art…" : "Hand-cast gypsum piece…"}
            />
          </div>
          <div className="sm:col-span-2">
            <CustomTextEditor
              name="descAr"
              control={control}
              label="Description (Arabic)"
              dir="rtl"
              placeholder={isFrame ? "لوحة حائط مؤطرة…" : "قطعة جبس مصبوبة يدويًا…"}
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1 text-[13px] font-medium text-mocha">
              Main photo *
            </div>
            <div className="mb-3 rounded-[14px] border border-line bg-cream px-4 py-3 text-[12.5px] leading-[1.7] text-coffee">
              <div className="font-medium text-ink">
                Shoot it like Amazon: the piece alone on pure white.
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 ps-4">
                <li>
                  Pure white background (RGB 255, 255, 255) — no shadows behind
                  the piece.
                </li>
                <li>
                  No props: no dried flowers, no marble, no extra accessories.
                </li>
                <li>The full set only, centred, filling most of the frame.</li>
                <li>Square, at least 1000×1000px, sharp and well lit.</li>
              </ul>
              <div className="mt-2 text-[12px] text-taupe" dir="rtl">
                على خلفية بيضاء نقية تماماً (RGB 255,255,255) وبدون أي إكسسوارات
                إضافية (مثل الورد المجفف). تأكد أن أول صورة ترفعها هي للطقم وحده
                مفصولاً بخلفية بيضاء.
              </div>
            </div>
            <Controller
              name="img"
              control={control}
              render={({ field }) => (
                <ImagePicker value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.img && (
              <div className="mt-2 text-[12.5px] text-rust">
                {errors.img.message}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1 text-[13px] font-medium text-mocha">
              Gallery photos
            </div>
            <div className="mb-3 text-[12.5px] leading-[1.7] text-taupe">
              Extra angles, close-ups and styled shots — these may use props and
              backgrounds. Shown after the main photo, in the order you upload
              them. Use the × on a photo to remove it.
            </div>
            <Controller
              name="gallery"
              control={control}
              render={({ field }) => (
                <ImagePicker
                  values={field.value}
                  onChangeMany={field.onChange}
                />
              )}
            />
          </div>

          <div className="rounded-[16px] border border-line bg-cream/60 p-4 sm:col-span-2 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-lg font-semibold">
                  Sizes &amp; prices
                </div>
                <div className="mt-0.5 max-w-[520px] text-[12.5px] leading-[1.6] text-taupe">
                  {isFrame
                    ? "Sell this frame in several sizes, each with its own price. Leave off for a single size."
                    : "Sell this piece in several sizes or options, each with its own price. Leave off for a single price."}
                </div>
              </div>
              <Controller
                name="hasVariants"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          // Start with one empty row the first time it's on.
                          if (e.target.checked && getValues("variants").length === 0) {
                            setValue("variants", [
                              { labelEn: "", labelAr: "", price: Number.NaN },
                            ]);
                          }
                        }}
                        color="secondary"
                      />
                    }
                    label={field.value ? "Has sizes" : "Single price"}
                  />
                )}
              />
            </div>
            {hasVariants && (
              <div className="mt-4">
                <VariantsEditor
                  control={control}
                  register={register}
                  errors={errors}
                  isFrame={isFrame}
                />
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <Controller
              name="customizable"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={field.onChange}
                      color="secondary"
                    />
                  }
                  label="Customizable (buyer can enter a name to cast)"
                />
              )}
            />
          </div>

          <div className="sm:col-span-2">
            <Controller
              name="isFeatured"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={field.onChange}
                      color="secondary"
                    />
                  }
                  label='Featured (show in "Most loved pieces" on the homepage)'
                />
              )}
            />
          </div>

          <div className="mt-2 border-t border-line pt-5 sm:col-span-2">
            <div className="font-display text-lg font-semibold">
              Product details
            </div>
            <div className="mt-1 text-[12.5px] text-taupe">
              The four spec rows shown on the product page. Leave a row empty to
              use the site default{isFrame ? " for frames" : ""}.
            </div>
          </div>

          {specRows.map((row) => (
            <Fragment key={row.en}>
              <TextField
                label={`${row.label} (English)`}
                placeholder={row.placeholderEn}
                {...register(row.en)}
              />
              <TextField
                label={`${row.label} (Arabic)`}
                placeholder={row.placeholderAr}
                slotProps={{ htmlInput: { dir: "rtl" } }}
                {...register(row.ar)}
              />
            </Fragment>
          ))}
        </div>

        <div className="mt-6.5 flex gap-3">
          <Button
            type="submit"
            variant="contained"
            disableElevation
            disabled={isSubmitting}
            sx={{ px: 3.5, py: 1.5 }}
          >
            {editing ? "Save changes" : "Publish to store"}
          </Button>
          <Button
            component={Link}
            href="/admin/products"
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
