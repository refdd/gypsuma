import { z } from "zod";
import { egyptPhoneField } from "@/lib/phone";
import { SLUG_HINT, SLUG_MAX_LENGTH, SLUG_PATTERN } from "@/lib/slug";

/** Request-body validation for the API route handlers (English messages). */

/** Required on create and update — the public URL key for products and posts. */
export const slugField = z
  .string({ error: "Slug is required." })
  .trim()
  .toLowerCase()
  .min(1, "Slug is required.")
  .max(SLUG_MAX_LENGTH, `Slug must be at most ${SLUG_MAX_LENGTH} characters.`)
  .regex(SLUG_PATTERN, SLUG_HINT);

export const categoryBodySchema = z.object({
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().default(""),
});

export type CategoryBody = z.infer<typeof categoryBodySchema>;

export const productBodySchema = z.object({
  slug: slugField,
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().default(""),
  price: z.number().int().positive("Enter a valid price."),
  categoryId: z.string().min(1, "Pick a category."),
  descEn: z.string().trim().default(""),
  descAr: z.string().trim().default(""),
  img: z.string().min(1, "Pick a product photo."),
  customizable: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  materialEn: z.string().trim().default(""),
  materialAr: z.string().trim().default(""),
  finishEn: z.string().trim().default(""),
  finishAr: z.string().trim().default(""),
  careEn: z.string().trim().default(""),
  careAr: z.string().trim().default(""),
  deliveryEn: z.string().trim().default(""),
  deliveryAr: z.string().trim().default(""),
});

export type ProductBody = z.infer<typeof productBodySchema>;

export const postBodySchema = z.object({
  slug: slugField,
  titleEn: z.string().trim().min(1, "English title is required."),
  titleAr: z.string().trim().default(""),
  tagEn: z.string().trim().default("News"),
  tagAr: z.string().trim().default("أخبار"),
  dateEn: z.string().trim().default(""),
  dateAr: z.string().trim().default(""),
  parasEn: z.array(z.string().trim().min(1)).min(1, "English body is required."),
  parasAr: z.array(z.string().trim().min(1)).default([]),
  img: z.string().min(1, "Pick a cover photo."),
});

export type PostBody = z.infer<typeof postBodySchema>;

export const orderBodySchema = z.object({
  payment: z.enum(["cod", "card"]),
  promoCode: z.string().trim().default(""),
  /** Storefront language at checkout — used for the confirmation email. */
  lang: z.enum(["en", "ar"]).default("en"),
  customer: z.object({
    name: z.string().trim().min(2),
    phone: egyptPhoneField(
      "Phone number is required.",
      "Enter a valid Egyptian mobile number (e.g. 01012345678).",
    ),
    email: z.string().trim().default(""),
    city: z.string().trim().min(1),
    address: z.string().trim().min(5),
    notes: z.string().trim().default(""),
  }),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      label: z.string().trim().default(""),
    })
    .nullish(),
  items: z
    .array(
      z.object({
        productSlug: z.string().min(1),
        qty: z.number().int().min(1).max(50),
        note: z.string().trim().default(""),
      }),
    )
    .min(1, "The cart is empty."),
});

export type OrderBody = z.infer<typeof orderBodySchema>;

export const orderStatusBodySchema = z.object({
  status: z.enum(["new", "casting", "shipped", "delivered"]),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

export type LoginBody = z.infer<typeof loginBodySchema>;
