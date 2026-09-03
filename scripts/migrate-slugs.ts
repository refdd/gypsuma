/**
 * One-off data migration: add the required unique `slug` column to products
 * and posts, and back-fill every existing row from its English name/title.
 *
 * Safe to re-run: the column/index are created only if missing and only rows
 * without a slug are touched. Run BEFORE `prisma db push` on a database that
 * already has data (db push cannot add a NOT NULL column to a populated table):
 *
 *   npx tsx scripts/migrate-slugs.ts
 *   npx prisma db push
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { slugify, uniqueSlug } from "../src/lib/slug";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

interface Target {
  table: "products" | "posts";
  /** Column the slug is derived from. */
  source: "nameEn" | "titleEn";
  indexName: string;
}

const TARGETS: Target[] = [
  { table: "products", source: "nameEn", indexName: "products_slug_key" },
  { table: "posts", source: "titleEn", indexName: "posts_slug_key" },
];

async function migrate({ table, source, indexName }: Target) {
  // 1. Column, nullable for now so existing rows are allowed.
  await prisma.$executeRawUnsafe(
    `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "slug" TEXT`,
  );

  // 2. Slugs already present (re-run, or rows created after a partial run).
  const existing = await prisma.$queryRawUnsafe<{ slug: string }[]>(
    `SELECT "slug" FROM "${table}" WHERE "slug" IS NOT NULL AND "slug" <> ''`,
  );
  const taken = new Set(existing.map((row) => row.slug));

  // 3. Back-fill the rest, oldest first so the un-suffixed slug goes to the
  //    original row when two names collide.
  const rows = await prisma.$queryRawUnsafe<{ id: string; source: string }[]>(
    `SELECT "id", "${source}" AS "source" FROM "${table}"
     WHERE "slug" IS NULL OR "slug" = ''
     ORDER BY "createdAt" ASC, "id" ASC`,
  );
  for (const row of rows) {
    const base = slugify(row.source) || row.id.toLowerCase();
    const slug = uniqueSlug(base, taken);
    taken.add(slug);
    await prisma.$executeRawUnsafe(
      `UPDATE "${table}" SET "slug" = $1 WHERE "id" = $2`,
      slug,
      row.id,
    );
    console.log(`  ${table}/${row.id}  →  ${slug}`);
  }

  // 4. Lock it down to match the Prisma schema (`slug String @unique`).
  await prisma.$executeRawUnsafe(
    `ALTER TABLE "${table}" ALTER COLUMN "slug" SET NOT NULL`,
  );
  await prisma.$executeRawUnsafe(
    `CREATE UNIQUE INDEX IF NOT EXISTS "${indexName}" ON "${table}"("slug")`,
  );

  return rows.length;
}

async function main() {
  for (const target of TARGETS) {
    console.log(`Migrating ${target.table}…`);
    const count = await migrate(target);
    console.log(`  ${count} ${target.table} back-filled.`);
  }
  console.log("Done. Now run: npx prisma db push");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
