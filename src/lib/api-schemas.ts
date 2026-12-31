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
  line: z.enum(["cast", "frames"]).default("cast"),
  descEn: z.string().trim().max(120).default(""),
  descAr: z.string().trim().max(120).default(""),
  img: z.string().trim().default(""),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

/** Internal paths ("/shop?cat=…") or absolute http(s) URLs only. */
const linkOrEmpty = z
  .string()
  .trim()
  .default("")
  .refine(
    (v) =>
      v === "" || /^\/(?!\/)\S*$/.test(v) || /^https?:\/\/\S+$/i.test(v),
    { message: "Link must start with / or http(s)://." },
  );

export const heroSlideBodySchema = z.object({
  titleEn: z.string().trim().min(1, "English title is required.").max(90),
  titleAr: z.string().trim().max(90).default(""),
  descEn: z.string().trim().max(240).default(""),
  descAr: z.string().trim().max(240).default(""),
  ctaEn: z.string().trim().max(30).default(""),
  ctaAr: z.string().trim().max(30).default(""),
  img: z.string().trim().min(1, "Pick a slide photo."),
  categoryId: z
    .string()
    .trim()
    .nullish()
    .transform((v) => v || null),
  href: linkOrEmpty,
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export type HeroSlideBody = z.infer<typeof heroSlideBodySchema>;

export type CategoryBody = z.infer<typeof categoryBodySchema>;

/** One size/option row from the admin form. `id` is set for existing rows. */
export const variantBodySchema = z.object({
  id: z.string().trim().optional(),
  labelEn: z.string().trim().min(1, "Each size needs an English label.").max(60),
  labelAr: z.string().trim().max(60).default(""),
  price: z.number().int().positive("Each size needs a valid price."),
});

export const productBodySchema = z.object({
  slug: slugField,
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().default(""),
  price: z.number().int().positive("Enter a valid price."),
  categoryId: z.string().min(1, "Pick a category."),
  descEn: z.string().trim().default(""),
  descAr: z.string().trim().default(""),
  img: z.string().min(1, "Pick a main product photo."),
  gallery: z.array(z.string().min(1)).max(12).default([]),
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
  /** Empty = the product has one price (`price`). */
  variants: z
    .array(variantBodySchema)
    .max(30, "Up to 30 sizes per product.")
    .default([])
    .refine(
      (vs) =>
        new Set(vs.map((v) => v.labelEn.toLowerCase())).size === vs.length,
      { message: "Two sizes have the same English label." },
    ),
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
        variantId: z.string().trim().default(""),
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

export const whatsappClickBodySchema = z.object({
  source: z.enum(["product", "cart"]),
  visitorId: z.uuid(),
});

const urlOrEmpty = z
  .string()
  .trim()
  .default("")
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), {
    message: "Social links must start with http:// or https://.",
  });

export const settingsBodySchema = z
  .object({
    delivery: z.object({
      enabled: z.boolean(),
      fee: z.number().int().min(0, "Delivery fee can't be negative."),
      freeEnabled: z.boolean(),
      freeThreshold: z
        .number()
        .int()
        .min(0, "Free-delivery threshold can't be negative."),
    }),
    contact: z.object({
      phone: z.string().trim().max(40).default(""),
      whatsapp: z.string().trim().max(40).default(""),
      email: z
        .string()
        .trim()
        .default("")
        .refine((v) => v === "" || z.email().safeParse(v).success, {
          message: "Enter a valid email address.",
        }),
    }),
    ordering: z.object({ whatsapp: z.boolean() }),
    social: z.object({
      instagram: urlOrEmpty,
      facebook: urlOrEmpty,
      tiktok: urlOrEmpty,
    }),
    languages: z.object({
      default: z.enum(["en", "ar"]),
      enabled: z.object({ en: z.boolean(), ar: z.boolean() }),
    }),
  })
  .superRefine((data, ctx) => {
    const { enabled } = data.languages;
    if (!enabled.en && !enabled.ar) {
      ctx.addIssue({
        code: "custom",
        path: ["languages", "enabled"],
        message: "At least one language must stay enabled.",
      });
    }
    if (!enabled[data.languages.default]) {
      ctx.addIssue({
        code: "custom",
        path: ["languages", "default"],
        message: "The default language must be one of the enabled languages.",
      });
    }
  });

export type SettingsBody = z.infer<typeof settingsBodySchema>;

export const loginBodySchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

export type LoginBody = z.infer<typeof loginBodySchema>;
