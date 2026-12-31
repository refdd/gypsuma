export type Lang = "en" | "ar";

export type Localized = Record<Lang, string>;

/** Store-wide settings managed in the admin panel (single row). */
export interface StoreSettings {
  delivery: {
    /** When false, checkout is paused and the API refuses new orders. */
    enabled: boolean;
    /** Flat fee in EGP. */
    fee: number;
    /** Free delivery above the threshold is a separate switch. */
    freeEnabled: boolean;
    /** Orders at or above this amount (after discount) ship free. */
    freeThreshold: number;
  };
  contact: {
    /** As displayed, e.g. "+20 10 12088779". */
    phone: string;
    /** Number that receives WhatsApp chats and order follow-ups. */
    whatsapp: string;
    email: string;
  };
  ordering: {
    /** Shows "Order on WhatsApp" on product pages and in the cart. */
    whatsapp: boolean;
  };
  social: {
    instagram: string;
    facebook: string;
    tiktok: string;
  };
  languages: {
    default: Lang;
    /** Which storefront languages visitors can use. At least one is true. */
    enabled: Record<Lang, boolean>;
  };
}

/** Where "Order on WhatsApp" was clicked. */
export type WhatsappClickSource = "product" | "cart";

/** Clicks on "Order on WhatsApp" — potential orders. */
export interface WhatsappClickStats {
  total: number;
  /** Distinct browsers that clicked. */
  shoppers: number;
  bySource: Record<WhatsappClickSource, number>;
}

/** The studio's two crafts — hand-cast gypsum and framed wall art. */
export type ProductLine = "cast" | "frames";

export const PRODUCT_LINES: ProductLine[] = ["cast", "frames"];

/** Managed in the admin panel; the four built-in ids are seeded. */
export interface Category {
  id: string;
  name: Localized;
  line: ProductLine;
  /** Subtitle on the home category card. */
  desc: Localized;
  /** Card photo; empty keeps the category off the homepage. */
  img: string;
  sortOrder: number;
  builtin: boolean;
  productCount: number;
}

/** A homepage hero slide. */
export interface HeroSlide {
  id: string;
  title: Localized;
  desc: Localized;
  /** Button label; empty = the dictionary's default. */
  cta: Localized;
  img: string;
  /** Linked category, if any — its line also picks the slide's frame style. */
  category: { id: string; name: Localized; line: ProductLine } | null;
  /** Custom link, used when no category is linked. */
  href: string;
  sortOrder: number;
  isActive: boolean;
}

/** Per-product spec rows (Material/Finish/Care/Delivery). Empty = site default. */
export interface ProductSpecs {
  material: Localized;
  finish: Localized;
  care: Localized;
  delivery: Localized;
}

/** A size/option of a product with its own price. */
export interface ProductVariant {
  id: string;
  label: Localized;
  price: number;
}

export interface Product {
  /** Unique, URL-safe identifier — used in every route and lookup instead of the DB id. */
  slug: string;
  /** Main catalog photo — product alone on a pure-white background. */
  img: string;
  /** Extra gallery photos shown after the main image, in order. */
  gallery: string[];
  categoryId: string;
  category: { id: string; name: Localized; line: ProductLine };
  /** Single price, or the cheapest variant's price when there are variants. */
  price: number;
  /** Sizes/options in display order; empty = one price for the product. */
  variants: ProductVariant[];
  /** Buyer can enter a name to cast on the piece. */
  customizable: boolean;
  /** Highlighted in the homepage "Most loved pieces" section. */
  isFeatured: boolean;
  /** Hidden from the storefront when false. */
  isActive: boolean;
  badge: Localized | null;
  name: Localized;
  desc: Localized;
  specs: ProductSpecs;
  builtin: boolean;
}

export interface Post {
  /** Unique, URL-safe identifier — used in every route and lookup instead of the DB id. */
  slug: string;
  /** ISO timestamps for structured data (the localized `date` is display text). */
  publishedAt: string;
  updatedAt: string;
  img: string;
  tag: Localized;
  date: Localized;
  title: Localized;
  excerpt: Localized;
  paras: Record<Lang, string[]>;
  builtin: boolean;
}

/** A post without its body — what cards and lists need. */
export type PostSummary = Omit<Post, "paras">;

export interface CartItem {
  productSlug: string;
  /** Chosen size/option; "" for products without variants. */
  variantId: string;
  qty: number;
  /** Personalization note (name to cast). */
  note: string;
}

export type PaymentMethod = "cod" | "card";

export type OrderStatus = "new" | "casting" | "shipped" | "delivered";

export interface OrderItem {
  productId: string;
  /** Public product handle; empty if the product was deleted since. */
  productSlug: string;
  /** Current catalog photo; empty if the product was deleted since. */
  productImg: string;
  name: string;
  variantId: string;
  /** Size/option label at order time; "" when the product had none. */
  variant: string;
  qty: number;
  price: number;
  note: string;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes: string;
}

/** Delivery location pinned on the checkout map. */
export interface OrderLocation {
  lat: number;
  lng: number;
  label: string;
}

export interface Order {
  no: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  payment: PaymentMethod;
  customer: OrderCustomer;
  location: OrderLocation | null;
  status: OrderStatus;
}
