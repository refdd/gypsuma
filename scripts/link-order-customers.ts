/**
 * One-off data migration: create a `customers` row for every phone number in
 * existing orders and link those orders to it. Each customer takes the details
 * of their most recent order (keeping the latest non-empty email / location).
 *
 * Safe to re-run: only orders without a customer are touched. Run AFTER
 * `prisma db push` has created the `customers` table and `customerId` column:
 *
 *   npx prisma db push
 *   npx tsx scripts/link-order-customers.ts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { normalizeEgyptPhone } from "../src/lib/phone";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const orders = await prisma.order.findMany({
    where: { customerId: null },
    orderBy: { createdAt: "asc" },
  });

  // Oldest first, so later orders overwrite earlier details.
  const byPhone = new Map<string, typeof orders>();
  for (const order of orders) {
    const phone = normalizeEgyptPhone(order.phone) ?? order.phone;
    byPhone.set(phone, [...(byPhone.get(phone) ?? []), order]);
  }

  for (const [phone, group] of byPhone) {
    const latest = group[group.length - 1];
    const withEmail = group.findLast((o) => o.email);
    const withLocation = group.findLast((o) => o.locationLat !== null);
    const details = {
      name: latest.name,
      city: latest.city,
      address: latest.address,
      ...(withEmail ? { email: withEmail.email } : {}),
      ...(withLocation
        ? {
            locationLat: withLocation.locationLat,
            locationLng: withLocation.locationLng,
            locationLabel: withLocation.locationLabel,
          }
        : {}),
    };

    const customer = await prisma.customer.upsert({
      where: { phone },
      create: { phone, ...details },
      // An existing customer already has newer details from live checkouts.
      update: {},
    });
    await prisma.order.updateMany({
      where: { id: { in: group.map((o) => o.id) } },
      data: { customerId: customer.id },
    });
    console.log(`${phone.slice(0, 4)}…  ${group.length} order(s) linked`);
  }

  console.log(
    `Done: ${orders.length} order(s), ${byPhone.size} customer(s).`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
