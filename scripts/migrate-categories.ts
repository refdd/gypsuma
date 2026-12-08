/**
 * One-off data migration: create the four built-in categories and point
 * every existing product's categoryId at them (copied from the old enum).
 * Run with: npx tsx scripts/migrate-categories.ts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const BUILTIN_CATEGORIES = [
  { id: "names", nameEn: "Name Trays", nameAr: "صواني الأسماء" },
  { id: "vases", nameEn: "Vases", nameAr: "فازات" },
  { id: "sets", nameEn: "Gift Sets", nameAr: "أطقم هدايا" },
  { id: "custom", nameEn: "Custom Orders", nameAr: "طلبات خاصة" },
];

async function main() {
  for (const cat of BUILTIN_CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: { ...cat, builtin: true },
    });
  }

  const updated = await prisma.$executeRawUnsafe(
    `UPDATE "products" SET "categoryId" = "cat"::text WHERE "categoryId" IS NULL`,
  );
  console.log(`Categories created; ${updated} products linked.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
