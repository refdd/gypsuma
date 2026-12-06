import type { Prisma } from "@/generated/prisma/client";
import type { ProductBody } from "@/lib/api-schemas";

/**
 * Splits a validated product body into the product columns and its sizes.
 * With sizes, the product's own `price` mirrors the cheapest one so cards,
 * feeds and structured data can show a "from" price.
 */
export function splitProductBody(body: ProductBody) {
  const { variants, ...product } = body;
  const price =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.price))
      : product.price;
  return { product: { ...product, price }, variants };
}

/**
 * Makes the product's sizes match `variants` (in order): rows with a known
 * id are updated in place — so past orders stay linked — missing rows are
 * deleted (order items keep their label snapshot) and new rows are created.
 */
export async function syncVariants(
  tx: Prisma.TransactionClient,
  productId: string,
  variants: ProductBody["variants"],
) {
  const existing = await tx.productVariant.findMany({
    where: { productId },
    select: { id: true },
  });
  const known = new Set(existing.map((v) => v.id));
  const keep = new Set(
    variants.flatMap((v) => (v.id && known.has(v.id) ? [v.id] : [])),
  );

  await tx.productVariant.deleteMany({
    where: { productId, id: { notIn: [...keep] } },
  });

  for (const [sortOrder, v] of variants.entries()) {
    const data = {
      labelEn: v.labelEn,
      labelAr: v.labelAr,
      price: v.price,
      sortOrder,
    };
    if (v.id && keep.has(v.id)) {
      await tx.productVariant.update({ where: { id: v.id }, data });
    } else {
      await tx.productVariant.create({ data: { ...data, productId } });
    }
  }
}
