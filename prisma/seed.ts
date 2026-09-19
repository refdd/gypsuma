import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  BUILTIN_CATEGORIES,
  BUILTIN_PRODUCTS,
  FEATURED_IDS,
} from "../src/lib/data/products";
import { BUILTIN_POSTS } from "../src/lib/data/posts";
import { DEFAULT_SETTINGS, toSettingsRow } from "../src/lib/settings";
import { slugify } from "../src/lib/slug";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Built-in content is code-owned (the admin API blocks editing it), so the
  // seed force-updates it in place — re-running refreshes brand copy everywhere.
  for (const cat of BUILTIN_CATEGORIES) {
    const { id, ...data } = cat;
    await prisma.category.upsert({
      where: { id },
      update: { ...data, builtin: true },
      create: { id, ...data, builtin: true },
    });
  }

  for (const p of BUILTIN_PRODUCTS) {
    const data = {
      // Same rule as scripts/migrate-slugs.ts so seeded rows match migrated ones.
      slug: slugify(p.name.en),
      nameEn: p.name.en,
      nameAr: p.name.ar,
      descEn: p.desc.en,
      descAr: p.desc.ar,
      badgeEn: p.badge?.en ?? null,
      badgeAr: p.badge?.ar ?? null,
      img: p.img,
      gallery: [],
      categoryId: p.cat,
      price: p.price,
      customizable: p.customizable,
      isFeatured: FEATURED_IDS.includes(p.id),
      builtin: true,
    };
    await prisma.product.upsert({
      where: { id: p.id },
      update: data,
      create: { id: p.id, ...data },
    });
  }

  for (const b of BUILTIN_POSTS) {
    const data = {
      slug: slugify(b.title.en),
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
    };
    // If the admin has edited this post (builtin flipped to false), leave it
    // alone so their changes survive a re-seed. Otherwise refresh/create it.
    const existing = await prisma.post.findUnique({ where: { id: b.id } });
    if (existing && !existing.builtin) continue;
    await prisma.post.upsert({
      where: { id: b.id },
      update: data,
      create: { id: b.id, ...data },
    });
  }

  await prisma.user.upsert({
    where: { email: "admin@gypsuma.com" },
    update: {},
    create: {
      email: "admin@gypsuma.com",
      name: "Gypsuma Team",
      passwordHash: await bcrypt.hash("gypsuma-admin", 10),
      role: "admin",
    },
  });

  // Store settings: created once from the shipped defaults; admin edits win
  // on re-seed because `update` is empty.
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default", ...toSettingsRow(DEFAULT_SETTINGS) },
  });

  console.log("Seeded products, posts, store settings and admin user.");
  console.log("Admin login: admin@gypsuma.com / gypsuma-admin");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
