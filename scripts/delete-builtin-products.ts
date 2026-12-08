/**
 * One-off: delete every built-in (seeded) product. Order items that pointed at
 * them keep their name/price snapshot; their productId becomes null.
 *
 *   npx tsx scripts/delete-builtin-products.ts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const { count } = await prisma.product.deleteMany({ where: { builtin: true } });
  const left = await prisma.product.count();
  console.log(`Deleted ${count} built-in products; ${left} products remain.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
