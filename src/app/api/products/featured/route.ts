import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/db";
import { PRODUCT_INCLUDE, toProductDto } from "@/lib/serializers";

/** Products flagged as featured — powers the homepage "Most loved pieces" grid. */
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      orderBy: { createdAt: "asc" },
      include: PRODUCT_INCLUDE,
    });
    return NextResponse.json(products.map(toProductDto));
  } catch (error) {
    return handleApiError(error);
  }
}
