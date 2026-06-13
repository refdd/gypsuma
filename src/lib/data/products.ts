import type { Localized } from "@/lib/types";

/** Seed-only shape — `cat` is the id of a built-in category. */
export interface SeedProduct {
  id: string;
  img: string;
  cat: string;
  price: number;
  customizable: boolean;
  badge: Localized | null;
  name: Localized;
  desc: Localized;
  builtin: boolean;
}

export const BUILTIN_CATEGORIES = [
  { id: "names", nameEn: "Name Trays", nameAr: "صواني الأسماء" },
  { id: "vases", nameEn: "Vases", nameAr: "فازات" },
  { id: "sets", nameEn: "Gift Sets", nameAr: "أطقم هدايا" },
  { id: "custom", nameEn: "Custom Orders", nameAr: "طلبات خاصة" },
];

const BESTSELLER = { en: "Bestseller", ar: "الأكثر مبيعًا" };

export const BUILTIN_PRODUCTS: SeedProduct[] = [
  {
    id: "p1",
    img: "/images/p01.png",
    cat: "names",
    price: 950,
    customizable: true,
    badge: BESTSELLER,
    builtin: true,
    name: { en: "Cloud Name Tray — Cream", ar: "صينية سحابة بالاسم — كريمي" },
    desc: {
      en: "A hand-cast cloud-shaped tray crowned with your name in raised gypsum letters, finished with our terracotta splatter. Made to order with any name up to 8 letters.",
      ar: "صينية على شكل سحابة مصبوبة يدويًا، تعلوها حروف جبسية بارزة باسمك، مع لمسات سبلاش تيراكوتا. تُصنع حسب الطلب لأي اسم حتى ٨ حروف.",
    },
  },
  {
    id: "p2",
    img: "/images/p02.png",
    cat: "names",
    price: 850,
    customizable: true,
    badge: null,
    builtin: true,
    name: {
      en: "Oval Name Tray — Terracotta",
      ar: "صينية بيضاوية بالاسم — تيراكوتا",
    },
    desc: {
      en: "Our signature oval tray in warm terracotta with white splatter, paired with standing letters in soft white. A statement piece for consoles and entryways.",
      ar: "صينيتنا البيضاوية المميزة بلون التيراكوتا الدافئ مع سبلاش أبيض، وحروف قائمة بالأبيض الناعم. قطعة مميزة للكونسول والمداخل.",
    },
  },
  {
    id: "p3",
    img: "/images/p03.png",
    cat: "sets",
    price: 1450,
    customizable: true,
    badge: null,
    builtin: true,
    name: { en: "Name Stand Gift Set", ar: "طقم هدية بالاسم" },
    desc: {
      en: "The full gifting moment: an arched name stand, a ribbed bud vase with dried gypsophila, and a tealight bowl on a terracotta tray.",
      ar: "هدية متكاملة: استاند اسم بشكل قوس، فازة مضلعة مع ورد جبسوفيليا مجفف، ووعاء شمعة على صينية تيراكوتا.",
    },
  },
  {
    id: "p4",
    img: "/images/p04.png",
    cat: "names",
    price: 900,
    customizable: true,
    badge: null,
    builtin: true,
    name: { en: "Arch Name Tray — Blush", ar: "صينية آرش بالاسم — وردي" },
    desc: {
      en: "Soft lavender-white base with blush letters arched across the top — gentle, romantic, and fully customizable.",
      ar: "قاعدة بيضاء بلمسة لافندر مع حروف وردية مقوّسة في الأعلى — ناعمة ورومانسية وقابلة للتخصيص بالكامل.",
    },
  },
  {
    id: "p5",
    img: "/images/p05.png",
    cat: "sets",
    price: 1100,
    customizable: false,
    badge: null,
    builtin: true,
    name: {
      en: "Blush Tray Set — Vase & Candle",
      ar: "طقم صينية وردي — فازة وشمعة",
    },
    desc: {
      en: "A ribbed bud vase and tealight holder on our oval terracotta tray. Comes with a bunch of dried gypsophila.",
      ar: "فازة مضلعة وحامل شمعة على صينيتنا البيضاوية تيراكوتا. يأتي الطقم مع باقة جبسوفيليا مجففة.",
    },
  },
  {
    id: "p6",
    img: "/images/p06.png",
    cat: "sets",
    price: 1350,
    customizable: false,
    badge: null,
    builtin: true,
    name: { en: "Midnight Bukhoor Set", ar: "طقم مبخرة ميدنايت" },
    desc: {
      en: "Glossy black free-form tray with a ribbed vase and a silver-crowned bukhoor burner, splattered in white. Dramatic and warm at once.",
      ar: "صينية سوداء لامعة بشكل حر مع فازة مضلعة ومبخرة بغطاء فضي، مع سبلاش أبيض. فخامة ودفء في طقم واحد.",
    },
  },
  {
    id: "p7",
    img: "/images/p07.png",
    cat: "vases",
    price: 650,
    customizable: false,
    badge: BESTSELLER,
    builtin: true,
    name: {
      en: "Donut Vase — Midnight Splatter",
      ar: "فازة دونات — أسود سبلاش",
    },
    desc: {
      en: "Our most-loved sculptural vase. Hand-cast gypsum in glossy midnight black, hand-splattered in white so no two pieces are ever alike.",
      ar: "الفازة الأكثر حبًا عند عملائنا. جبس مصبوب يدويًا بأسود لامع مع سبلاش أبيض يدوي — لا توجد قطعتان متشابهتان أبدًا.",
    },
  },
  {
    id: "p8",
    img: "/images/p08.png",
    cat: "sets",
    price: 1200,
    customizable: false,
    badge: null,
    builtin: true,
    name: { en: "Ink Splatter Duo Set", ar: "طقم سبلاش حبر" },
    desc: {
      en: "White ribbed vase and lidded candle bowl on an oval tray, splattered in deep ink. Crisp, graphic, and calm.",
      ar: "فازة بيضاء مضلعة ووعاء شمعة بغطاء على صينية بيضاوية، مع سبلاش حبر غامق. شكل جرافيكي هادئ وأنيق.",
    },
  },
  {
    id: "p9",
    img: "/images/p09.png",
    cat: "sets",
    price: 1800,
    customizable: false,
    badge: null,
    builtin: true,
    name: { en: "Noir Collection — 5 Pieces", ar: "مجموعة نوار — ٥ قطع" },
    desc: {
      en: "The complete midnight look: donut vase, bubble candlestick, ribbed vase, bukhoor burner and free-form tray. Our fullest set.",
      ar: "الإطلالة السوداء الكاملة: فازة دونات، شمعدان فقاعات، فازة مضلعة، مبخرة وصينية بشكل حر. أكبر أطقمنا.",
    },
  },
  {
    id: "p10",
    img: "/images/p10.png",
    cat: "vases",
    price: 600,
    customizable: false,
    badge: null,
    builtin: true,
    name: { en: "Donut Vase — Noir Gloss", ar: "فازة دونات — أسود لامع" },
    desc: {
      en: "The donut vase in high-gloss noir with a fine white fleck. Holds dried stems beautifully — or stands alone as sculpture.",
      ar: "فازة الدونات بأسود شديد اللمعان مع رشّات بيضاء دقيقة. مثالية للورد المجفف — أو كقطعة نحتية بمفردها.",
    },
  },
  {
    id: "p11",
    img: "/images/p11.png",
    cat: "sets",
    price: 1500,
    customizable: false,
    badge: null,
    builtin: true,
    name: {
      en: "Thinker & Flower Girl Planters",
      ar: "طقم التمثال وفتاة الورد",
    },
    desc: {
      en: "A sculptural thinker figure and a flower-crowned girl planter on a splattered oval tray. Cast and painted entirely by hand.",
      ar: "تمثال المفكر وفتاة بتاج ورد كأصيص نباتات على صينية بيضاوية مع سبلاش. مصبوبة ومرسومة يدويًا بالكامل.",
    },
  },
  {
    id: "p12",
    img: "/images/p12.png",
    cat: "sets",
    price: 1250,
    customizable: false,
    badge: { en: "New", ar: "جديد" },
    builtin: true,
    name: {
      en: "Pearl Bubble Vase & Bukhoor Set",
      ar: "طقم فازة فقاعات ومبخرة — لؤلؤي",
    },
    desc: {
      en: "Stacked bubble vase with gold-leaf touches and a silver-lidded bukhoor bowl on a free-form base. Soft white with warm gold.",
      ar: "فازة فقاعات متدرجة بلمسات ورق ذهب ومبخرة بغطاء فضي على قاعدة بشكل حر. أبيض ناعم مع ذهبي دافئ.",
    },
  },
  {
    id: "p13",
    img: "/images/ph-wedding.svg",
    cat: "custom",
    price: 2200,
    customizable: true,
    badge: null,
    builtin: true,
    name: {
      en: "Wedding Welcome Tray — Custom",
      ar: "صينية استقبال للفرح — حسب الطلب",
    },
    desc: {
      en: "A large welcome tray cast with the couple’s names for weddings and engagements. Send us the names and your colors — we sculpt the rest.",
      ar: "صينية استقبال كبيرة بأسماء العروسين للأفراح والخطوبة. ابعتلنا الأسماء وألوانك المفضلة — وإحنا نتولى الباقي.",
    },
  },
  {
    id: "p14",
    img: "/images/ph-candles.svg",
    cat: "sets",
    price: 700,
    customizable: false,
    badge: null,
    builtin: true,
    name: { en: "Scented Candle Trio", ar: "طقم ٣ شموع معطرة" },
    desc: {
      en: "Three hand-poured candles in gypsum bowls — oud, vanilla and fig. Refillable bowls you will keep forever.",
      ar: "ثلاث شموع مسكوبة يدويًا في أوعية جبس — عود وفانيليا وتين. الأوعية قابلة لإعادة التعبئة وتدوم للأبد.",
    },
  },
];

export const FEATURED_IDS = ["p7", "p1", "p12", "p6"];

export const PRODUCT_IMAGE_OPTIONS = Array.from(
  { length: 12 },
  (_, i) => `/images/p${String(i + 1).padStart(2, "0")}.png`,
);
