import { z } from "zod";
import type { Dictionary } from "@/lib/i18n";
import { egyptPhoneField } from "@/lib/phone";
import { SLUG_HINT, SLUG_MAX_LENGTH, SLUG_PATTERN } from "@/lib/slug";

/** Admin form slug field — required, mirrors the API rule. */
const slugFormField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required.")
  .max(SLUG_MAX_LENGTH, `Slug must be at most ${SLUG_MAX_LENGTH} characters.`)
  .regex(SLUG_PATTERN, SLUG_HINT);

export function buildCheckoutSchema(t: Dictionary) {
  return z
    .object({
      name: z.string().trim().min(2, t.errRequired),
      phone: egyptPhoneField(t.errRequired, t.errPhone),
      email: z
        .string()
        .trim()
        .email(t.errEmail)
        .optional()
        .or(z.literal("")),
      city: z.string().min(1, t.errRequired),
      address: z.string().trim().min(5, t.errRequired),
      notes: z.string().trim().optional(),
      payment: z.enum(["cod", "card"]),
      cardNumber: z.string().trim().optional(),
      cardExpiry: z.string().trim().optional(),
      cardCvv: z.string().trim().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.payment !== "card") return;
      if (!data.cardNumber || data.cardNumber.replace(/\s/g, "").length < 13) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: t.errCard,
        });
      }
      if (!data.cardExpiry || !/^\d{2}\/\d{2}$/.test(data.cardExpiry)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardExpiry"],
          message: t.errCard,
        });
      }
      if (!data.cardCvv || !/^\d{3,4}$/.test(data.cardCvv)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardCvv"],
          message: t.errCard,
        });
      }
    });
}

export type CheckoutFormValues = z.infer<ReturnType<typeof buildCheckoutSchema>>;

export function buildContactSchema(t: Dictionary) {
  return z.object({
    name: z.string().trim().min(2, t.errRequired),
    phone: egyptPhoneField(t.errRequired, t.errPhone),
    message: z.string().trim().min(5, t.errMessage),
  });
}

export type ContactFormValues = z.infer<ReturnType<typeof buildContactSchema>>;

/**
 * An empty number input arrives as NaN; accept it here and check the price
 * in superRefine, only for single-price products (with sizes it's unused).
 */
const priceField = z.number({ message: "Enter a valid price." }).or(z.nan());

export const productFormSchema = z
  .object({
  slug: slugFormField,
  nameEn: z.string().trim().min(1, "English name is required."),
  nameAr: z.string().trim().optional(),
  /** Used only when the product has no sizes. */
  price: priceField.optional(),
  /** On = the product is sold in several sizes, each with its own price. */
  hasVariants: z.boolean(),
  // Rows are checked in superRefine, and only while sizes are on — rows
  // left behind after switching sizes off must not block saving.
  variants: z.array(
    z.object({
      id: z.string().optional(),
      labelEn: z.string(),
      labelAr: z.string().optional(),
      price: z.number().or(z.nan()),
    }),
  ),
  categoryId: z.string().min(1, "Pick a category."),
  descEn: z.string().trim().optional(),
  descAr: z.string().trim().optional(),
  img: z.string().min(1, "Pick a main product photo."),
  gallery: z.array(z.string().min(1)).max(12),
  customizable: z.boolean(),
  isFeatured: z.boolean(),
  materialEn: z.string().trim().optional(),
  materialAr: z.string().trim().optional(),
  finishEn: z.string().trim().optional(),
  finishAr: z.string().trim().optional(),
  careEn: z.string().trim().optional(),
  careAr: z.string().trim().optional(),
  deliveryEn: z.string().trim().optional(),
  deliveryAr: z.string().trim().optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.hasVariants) {
      if (v.price === undefined || !Number.isFinite(v.price) || v.price <= 0) {
        ctx.addIssue({ code: "custom", path: ["price"], message: "Enter a valid price." });
      }
      return;
    }
    if (v.variants.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["variants"],
        message: "Add at least one size, or turn sizes off.",
      });
    }
    const seen = new Map<string, number>();
    v.variants.forEach((row, i) => {
      const key = row.labelEn.trim().toLowerCase();
      if (!key) {
        ctx.addIssue({ code: "custom", path: ["variants", i, "labelEn"], message: "Required." });
      } else if (key.length > 60) {
        ctx.addIssue({ code: "custom", path: ["variants", i, "labelEn"], message: "Max 60 characters." });
      }
      if (!Number.isInteger(row.price) || row.price <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "price"],
          message: "Enter a price (whole pounds).",
        });
      }
      if (!key) return;
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "labelEn"],
          message: "Duplicate size.",
        });
      }
      seen.set(key, i);
    });
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const blogFormSchema = z.object({
  slug: slugFormField,
  titleEn: z.string().trim().min(1, "English title is required."),
  titleAr: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  date: z.string().trim().optional(),
  bodyEn: z.string().trim().min(1, "English body is required."),
  bodyAr: z.string().trim().optional(),
  img: z.string().min(1, "Pick a cover photo."),
});

export type BlogFormValues = z.infer<typeof blogFormSchema>;

export const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
