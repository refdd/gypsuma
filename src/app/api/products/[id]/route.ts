import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { productBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { toProductDto } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) return jsonError("Product not found.", 404);
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return jsonError("Product not found.", 404);
    if (existing.builtin) return jsonError("Built-in products cannot be edited.", 403);

    const body = productBodySchema.parse(await request.json());
    const category = await prisma.category.findUnique({
      where: { id: body.categoryId },
    });
    if (!category) return jsonError("Unknown category.", 400);

    const product = await prisma.product.update({
      where: { id },
      data: body,
      include: { category: true },
    });
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return jsonError("Product not found.", 404);
    if (existing.builtin) return jsonError("Built-in products cannot be deleted.", 403);

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
