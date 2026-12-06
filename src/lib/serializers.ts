import type {
  Prisma,
  Category as DbCategory,
  HeroSlide as DbHeroSlide,
  Order as DbOrder,
  OrderItem as DbOrderItem,
  Post as DbPost,
  Product as DbProduct,
  ProductVariant as DbProductVariant,
} from "@/generated/prisma/client";
import type {
  Category,
  HeroSlide,
  Order,
  Post,
  PostSummary,
  Product,
} from "@/lib/types";

/** Maps DB rows to the localized shapes the frontend renders. */

/** Shared display order for categories (shop pills, home cards, admin). */
export const CATEGORY_ORDER: Prisma.CategoryOrderByWithRelationInput[] = [
  { sortOrder: "asc" },
  { createdAt: "asc" },
];

/** Shared display order for hero slides. */
export const HERO_SLIDE_ORDER: Prisma.HeroSlideOrderByWithRelationInput[] = [
  { sortOrder: "asc" },
  { createdAt: "asc" },
];

export function toCategoryDto(
  row: DbCategory & { _count?: { products: number } },
): Category {
  return {
    id: row.id,
    name: { en: row.nameEn, ar: row.nameAr || row.nameEn },
    line: row.line,
    desc: { en: row.descEn, ar: row.descAr || row.descEn },
    img: row.img,
    sortOrder: row.sortOrder,
    builtin: row.builtin,
    productCount: row._count?.products ?? 0,
  };
}

export function toHeroSlideDto(
  row: DbHeroSlide & { category: DbCategory | null },
): HeroSlide {
  return {
    id: row.id,
    title: { en: row.titleEn, ar: row.titleAr || row.titleEn },
    desc: { en: row.descEn, ar: row.descAr || row.descEn },
    cta: { en: row.ctaEn, ar: row.ctaAr || row.ctaEn },
    img: row.img,
    category: row.category
      ? {
          id: row.category.id,
          name: {
            en: row.category.nameEn,
            ar: row.category.nameAr || row.category.nameEn,
          },
          line: row.category.line,
        }
      : null,
    href: row.href,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}

/** Every product query loads its category and its sizes, in order. */
export const PRODUCT_INCLUDE = {
  category: true,
  variants: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
} satisfies Prisma.ProductInclude;

export function toProductDto(
  row: DbProduct & { category: DbCategory; variants: DbProductVariant[] },
): Product {
  return {
    slug: row.slug,
    img: row.img,
    gallery: row.gallery,
    categoryId: row.categoryId,
    category: {
      id: row.category.id,
      name: { en: row.category.nameEn, ar: row.category.nameAr || row.category.nameEn },
      line: row.category.line,
    },
    price: row.price,
    variants: row.variants.map((v) => ({
      id: v.id,
      label: { en: v.labelEn, ar: v.labelAr || v.labelEn },
      price: v.price,
    })),
    customizable: row.customizable,
    isFeatured: row.isFeatured,
    isActive: row.isActive,
    builtin: row.builtin,
    badge: row.badgeEn
      ? { en: row.badgeEn, ar: row.badgeAr ?? row.badgeEn }
      : null,
    name: { en: row.nameEn, ar: row.nameAr || row.nameEn },
    desc: { en: row.descEn, ar: row.descAr || row.descEn },
    specs: {
      material: { en: row.materialEn, ar: row.materialAr || row.materialEn },
      finish: { en: row.finishEn, ar: row.finishAr || row.finishEn },
      care: { en: row.careEn, ar: row.careAr || row.careEn },
      delivery: { en: row.deliveryEn, ar: row.deliveryAr || row.deliveryEn },
    },
  };
}

/** The columns a post card needs — pass as a Prisma `select` to skip the body. */
export const POST_SUMMARY_SELECT = {
  slug: true,
  createdAt: true,
  updatedAt: true,
  img: true,
  builtin: true,
  tagEn: true,
  tagAr: true,
  dateEn: true,
  dateAr: true,
  titleEn: true,
  titleAr: true,
  excerptEn: true,
  excerptAr: true,
} as const;

export function toPostSummaryDto(
  row: Pick<DbPost, keyof typeof POST_SUMMARY_SELECT>,
): PostSummary {
  return {
    slug: row.slug,
    publishedAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    img: row.img,
    builtin: row.builtin,
    tag: { en: row.tagEn, ar: row.tagAr || row.tagEn },
    date: { en: row.dateEn, ar: row.dateAr || row.dateEn },
    title: { en: row.titleEn, ar: row.titleAr || row.titleEn },
    excerpt: { en: row.excerptEn, ar: row.excerptAr || row.excerptEn },
  };
}

export function toPostDto(row: DbPost): Post {
  return {
    slug: row.slug,
    publishedAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    img: row.img,
    builtin: row.builtin,
    tag: { en: row.tagEn, ar: row.tagAr || row.tagEn },
    date: { en: row.dateEn, ar: row.dateAr || row.dateEn },
    title: { en: row.titleEn, ar: row.titleAr || row.titleEn },
    excerpt: { en: row.excerptEn, ar: row.excerptAr || row.excerptEn },
    paras: {
      en: row.parasEn,
      ar: row.parasAr.length > 0 ? row.parasAr : row.parasEn,
    },
  };
}

/** Order items include their product's slug and photo (see `ORDER_INCLUDE`). */
export const ORDER_INCLUDE = {
  items: { include: { product: { select: { slug: true, img: true } } } },
} as const;

type OrderRow = DbOrder & {
  items: (DbOrderItem & { product: { slug: string; img: string } | null })[];
};

export function toOrderDto(row: OrderRow): Order {
  return {
    no: row.no,
    date: row.createdAt.toISOString(),
    status: row.status,
    payment: row.payment,
    subtotal: row.subtotal,
    discount: row.discount,
    delivery: row.delivery,
    total: row.total,
    items: row.items.map((item) => ({
      productId: item.productId ?? "",
      productSlug: item.product?.slug ?? "",
      productImg: item.product?.img ?? "",
      name: item.name,
      variantId: item.variantId ?? "",
      variant: item.variantLabel,
      qty: item.qty,
      price: item.price,
      note: item.note,
    })),
    customer: {
      name: row.name,
      phone: row.phone,
      email: row.email,
      city: row.city,
      address: row.address,
      notes: row.notes,
    },
    location:
      row.locationLat !== null && row.locationLng !== null
        ? {
            lat: row.locationLat,
            lng: row.locationLng,
            label: row.locationLabel,
          }
        : null,
  };
}
