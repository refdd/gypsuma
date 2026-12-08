import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { categoryBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidateProductPages } from "@/lib/revalidate";
import { toCategoryDto } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) return jsonError("Category not found.", 404);
    return NextResponse.json(toCategoryDto(category));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { id } = await params;
    const body = categoryBodySchema.parse(await request.json());
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) return jsonError("Category not found.", 404);

    const category = await prisma.category.update({
      where: { id },
      data: body,
      include: { _count: { select: { products: true } } },
    });
    revalidateProductPages();
    return NextResponse.json(toCategoryDto(category));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { id } = await params;
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) return jsonError("Category not found.", 404);
    if (existing._count.products > 0) {
      return jsonError(
        `This category still has ${existing._count.products} product(s). Move or delete them first.`,
        409,
      );
    }

    await prisma.category.delete({ where: { id } });
    revalidateProductPages();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
