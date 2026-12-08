/**
 * One-off data migration for the "cast + frames" update (2026-12-06):
 *  - fills the new card fields on the built-in categories (only where empty),
 *  - tags the admin-created "Frame" category as the frames line (creating a
 *    "Frames" category if none exists),
 *  - adds three starter hero slides (left alone if they already exist, so
 *    admin edits survive a re-run).
 * Safe to re-run. Run with: npx tsx scripts/add-frames-and-hero.ts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { BUILTIN_CATEGORIES } from "../src/lib/data/products";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const FRAME_IMG = "/images/frame-01.webp";

async function main() {
  for (const { id, nameEn, nameAr, ...card } of BUILTIN_CATEGORIES) {
    const row = await prisma.category.findUnique({ where: { id } });
    if (!row) continue;
    if (row.img === "" && row.descEn === "" && row.sortOrder === 0) {
      await prisma.category.update({ where: { id }, data: card });
      console.log(`Filled card fields for "${nameEn}" (${nameAr}).`);
    }
  }

  // Any other cast category without an order goes after the built-ins.
  await prisma.category.updateMany({
    where: { builtin: false, sortOrder: 0, line: "cast" },
    data: { sortOrder: 10 },
  });

  let frames = await prisma.category.findFirst({
    where: {
      OR: [
        { line: "frames" },
        { nameEn: { startsWith: "frame", mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "asc" },
  });
  if (!frames) {
    frames = await prisma.category.create({
      data: { nameEn: "Frames", nameAr: "براويز" },
    });
    console.log("Created the Frames category.");
  }
  frames = await prisma.category.update({
    where: { id: frames.id },
    data: {
      line: "frames",
      img: frames.img || FRAME_IMG,
      descEn: frames.descEn || "Framed art for your walls",
      descAr: frames.descAr || "لوحات مؤطرة لجدران بيتك",
      sortOrder: frames.sortOrder || 20,
    },
  });
  console.log(`"${frames.nameEn}" is now in the frames line.`);

  const slides = [
    {
      id: "hero-cast",
      titleEn: "Sculpted by hand. Cast for your home.",
      titleAr: "منحوتة بأيدينا. مصبوبة لبيتك.",
      descEn:
        "Sculptural vases, name trays and gift sets — hand-cast in small batches from natural gypsum and finished with our signature splatter.",
      descAr:
        "فازات نحتية وصواني أسماء وأطقم هدايا — مصبوبة يدويًا بكميات صغيرة من الجبس الطبيعي، بلمسة السبلاش المميزة لنا.",
      ctaEn: "Shop gypsum pieces",
      ctaAr: "تسوّق قطع الجبس",
      img: "/images/p09.png",
      categoryId: null,
      href: "/shop?line=cast",
      sortOrder: 1,
    },
    {
      id: "hero-frames",
      titleEn: "Art that frames the room.",
      titleAr: "لوحات تكمّل المكان.",
      descEn:
        "Our new frames collection — made in our workshop in the same warm palette as our gypsum, ready to hang above a console or sofa.",
      descAr:
        "مجموعة البراويز الجديدة — نصنعها في ورشتنا بنفس ألوان الجبس الدافئة، جاهزة للتعليق فوق الكونسول أو الكنبة.",
      ctaEn: "Discover frames",
      ctaAr: "اكتشف البراويز",
      img: FRAME_IMG,
      categoryId: frames.id,
      href: "",
      sortOrder: 2,
    },
    {
      id: "hero-sets",
      titleEn: "Gifts that stay out on the table.",
      titleAr: "هدايا تبقى ظاهرة على الطاولة.",
      descEn:
        "Ready-to-gift compositions of vases, jars and trays — wrapped and delivered across Egypt.",
      descAr:
        "تنسيقات جاهزة للإهداء من فازات وعلب وصواني — مغلفة وتوصل لكل مصر.",
      ctaEn: "Shop gift sets",
      ctaAr: "تسوّق أطقم الهدايا",
      img: "/images/p12.png",
      categoryId: (await prisma.category.findUnique({ where: { id: "sets" } }))
        ? "sets"
        : null,
      href: "/shop",
      sortOrder: 3,
    },
  ];
  for (const { id, ...data } of slides) {
    await prisma.heroSlide.upsert({
      where: { id },
      update: {},
      create: { id, ...data },
    });
  }
  console.log(`Hero slides: ${await prisma.heroSlide.count()} in total.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
