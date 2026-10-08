import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { productBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidateProductPages } from "@/lib/revalidate";
import { toProductDto } from "@/lib/serializers";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { slug } = await params;
    const product = await prisma.product.findUnique({
      where: { slug },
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
    const { slug } = await params;
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return jsonError("Product not found.", 404);
    if (existing.builtin) return jsonError("Built-in products cannot be edited.", 403);

    const body = productBodySchema.parse(await request.json());
    const category = await prisma.category.findUnique({
      where: { id: body.categoryId },
    });
    if (!category) return jsonError("Unknown category.", 400);

    // The slug may be renamed — make sure the new one is free.
    if (body.slug !== existing.slug) {
      const clash = await prisma.product.findUnique({
        where: { slug: body.slug },
        select: { id: true },
      });
      if (clash) return jsonError("This slug is already in use. Pick another one.", 409);
    }

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: body,
      include: { category: true },
    });
    revalidateProductPages();
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { slug } = await params;
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return jsonError("Product not found.", 404);
    if (existing.builtin) return jsonError("Built-in products cannot be deleted.", 403);

    await prisma.product.delete({ where: { id: existing.id } });
    revalidateProductPages();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
