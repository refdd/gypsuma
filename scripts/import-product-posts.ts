/**
 * One-off content import: one long blog post per product.
 *
 * Reads a folder of JSON files (one per product, written ahead of time) and
 * upserts each into `posts`, using the product's main photo as the cover.
 * Safe to re-run: posts are matched by slug and updated in place.
 *
 *   npx tsx scripts/import-product-posts.ts <folder-with-json-files>
 */
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { SLUG_PATTERN } from "../src/lib/slug";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

interface ProductPostFile {
  productSlug: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  tagEn: string;
  tagAr: string;
  excerptEn: string;
  excerptAr: string;
  bodyEn: string;
  bodyAr: string;
}

const REQUIRED: (keyof ProductPostFile)[] = [
  "productSlug", "slug", "titleEn", "titleAr", "tagEn", "tagAr",
  "excerptEn", "excerptAr", "bodyEn", "bodyAr",
];

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: npx tsx scripts/import-product-posts.ts <folder>");

  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const products = await prisma.product.findMany({ select: { slug: true, img: true } });
  const imgBySlug = new Map(products.map((p) => [p.slug, p.img]));

  // Spread the publish dates one day apart, newest first, so the journal
  // doesn't show 36 posts stamped with the same day.
  const now = new Date();

  let i = 0;
  for (const file of files) {
    const post = JSON.parse(readFileSync(join(dir, file), "utf8")) as ProductPostFile;
    const missing = REQUIRED.filter((k) => !post[k]);
    if (missing.length) throw new Error(`${file}: missing ${missing.join(", ")}`);
    if (!SLUG_PATTERN.test(post.slug)) throw new Error(`${file}: bad slug "${post.slug}"`);
    const img = imgBySlug.get(post.productSlug);
    if (!img) throw new Error(`${file}: no product with slug "${post.productSlug}"`);

    const day = new Date(now.getTime() - i++ * 86_400_000);
    const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };
    const data = {
      titleEn: post.titleEn,
      titleAr: post.titleAr,
      tagEn: post.tagEn,
      tagAr: post.tagAr,
      dateEn: day.toLocaleDateString("en-US", opts),
      dateAr: day.toLocaleDateString("ar-EG", opts),
      excerptEn: post.excerptEn,
      excerptAr: post.excerptAr,
      parasEn: [post.bodyEn],
      parasAr: [post.bodyAr],
      img,
      builtin: false,
    };
    await prisma.post.upsert({
      where: { slug: post.slug },
      create: { slug: post.slug, ...data, createdAt: day },
      update: data,
    });
    console.log(`  ${post.slug}  ←  ${post.productSlug}`);
  }
  console.log(`Done: ${files.length} posts upserted.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
