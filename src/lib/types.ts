export type Lang = "en" | "ar";

export type Localized = Record<Lang, string>;

/** Managed in the admin panel; the four built-in ids are seeded. */
export interface Category {
  id: string;
  name: Localized;
  builtin: boolean;
  productCount: number;
}

/** Per-product spec rows (Material/Finish/Care/Delivery). Empty = site default. */
export interface ProductSpecs {
  material: Localized;
  finish: Localized;
  care: Localized;
  delivery: Localized;
}

export interface Product {
  /** Unique, URL-safe identifier — used in every route and lookup instead of the DB id. */
  slug: string;
  img: string;
  categoryId: string;
  category: { id: string; name: Localized };
  price: number;
  /** Buyer can enter a name to cast on the piece. */
  customizable: boolean;
  /** Highlighted in the homepage "Most loved pieces" section. */
  isFeatured: boolean;
  badge: Localized | null;
  name: Localized;
  desc: Localized;
  specs: ProductSpecs;
  builtin: boolean;
}

export interface Post {
  /** Unique, URL-safe identifier — used in every route and lookup instead of the DB id. */
  slug: string;
  img: string;
  tag: Localized;
  date: Localized;
  title: Localized;
  excerpt: Localized;
  paras: Record<Lang, string[]>;
  builtin: boolean;
}

export interface CartItem {
  productSlug: string;
  qty: number;
  /** Personalization note (name to cast). */
  note: string;
}

export type PaymentMethod = "cod" | "card";

export type OrderStatus = "new" | "casting" | "shipped" | "delivered";

export interface OrderItem {
  productId: string;
  name: string;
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
