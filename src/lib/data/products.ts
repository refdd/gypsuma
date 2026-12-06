import type { ProductLine } from "@/lib/types";

/**
 * Built-in categories. The seed refreshes their names on every run; the card
 * fields (line, description, photo, order) are only used when a category is
 * first created, so admin edits to them survive a re-seed.
 */
export const BUILTIN_CATEGORIES: {
  id: string;
  nameEn: string;
  nameAr: string;
  line: ProductLine;
  descEn: string;
  descAr: string;
  img: string;
  sortOrder: number;
}[] = [
  {
    id: "names",
    nameEn: "Name Trays",
    nameAr: "صواني الأسماء",
    line: "cast",
    descEn: "Your name, in sculpted letters",
    descAr: "اسمك، بحروف منحوتة",
    img: "/images/p02.png",
    sortOrder: 1,
  },
  {
    id: "vases",
    nameEn: "Vases",
    nameAr: "فازات",
    line: "cast",
    descEn: "Sculptural, one of a kind",
    descAr: "نحتية، لا تتكرر",
    img: "/images/p07.png",
    sortOrder: 2,
  },
  {
    id: "sets",
    nameEn: "Gift Sets",
    nameAr: "أطقم هدايا",
    line: "cast",
    descEn: "Ready-to-gift compositions",
    descAr: "تنسيقات جاهزة للإهداء",
    img: "/images/p12.png",
    sortOrder: 3,
  },
  {
    id: "custom",
    nameEn: "Custom Orders",
    nameAr: "طلبات خاصة",
    line: "cast",
    descEn: "",
    descAr: "",
    img: "",
    sortOrder: 90,
  },
];
