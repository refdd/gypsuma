import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { productBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidateProductPages } from "@/lib/revalidate";
import { toProductDto } from "@/lib/serializers";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "asc" },
      include: { category: true },
    });
    return NextResponse.json(products.map(toProductDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = productBodySchema.parse(await request.json());
    const category = await prisma.category.findUnique({
      where: { id: body.categoryId },
    });
    if (!category) return jsonError("Unknown category.", 400);

    const clash = await prisma.product.findUnique({
      where: { slug: body.slug },
      select: { id: true },
    });
    if (clash) return jsonError("This slug is already in use. Pick another one.", 409);

    const product = await prisma.product.create({
      data: { ...body, builtin: false },
      include: { category: true },
    });
    revalidateProductPages();
    return NextResponse.json(toProductDto(product), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
