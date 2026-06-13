import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { BUILTIN_CATEGORIES, BUILTIN_PRODUCTS } from "../src/lib/data/products";
import { BUILTIN_POSTS } from "../src/lib/data/posts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const cat of BUILTIN_CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: { ...cat, builtin: true },
    });
  }

  for (const p of BUILTIN_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        nameEn: p.name.en,
        nameAr: p.name.ar,
        descEn: p.desc.en,
        descAr: p.desc.ar,
        badgeEn: p.badge?.en ?? null,
        badgeAr: p.badge?.ar ?? null,
        img: p.img,
        categoryId: p.cat,
        price: p.price,
        customizable: p.customizable,
        builtin: true,
      },
    });
  }

  for (const b of BUILTIN_POSTS) {
    await prisma.post.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id,
        titleEn: b.title.en,
        titleAr: b.title.ar,
        tagEn: b.tag.en,
        tagAr: b.tag.ar,
        dateEn: b.date.en,
        dateAr: b.date.ar,
        excerptEn: b.excerpt.en,
        excerptAr: b.excerpt.ar,
        parasEn: b.paras.en,
        parasAr: b.paras.ar,
        img: b.img,
        builtin: true,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: "admin@kadous.shop" },
    update: {},
    create: {
      email: "admin@kadous.shop",
      name: "Kadous Team",
      passwordHash: await bcrypt.hash("kadous-admin", 10),
      role: "admin",
    },
  });

  console.log("Seeded products, posts and admin user.");
  console.log("Admin login: admin@kadous.shop / kadous-admin");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
