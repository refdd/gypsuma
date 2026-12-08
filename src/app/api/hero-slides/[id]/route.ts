import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { heroSlideBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { toHeroSlideDto } from "@/lib/serializers";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { id } = await params;
    const body = heroSlideBodySchema.parse(await request.json());
    const existing = await prisma.heroSlide.findUnique({ where: { id } });
    if (!existing) return jsonError("Slide not found.", 404);
    if (
      body.categoryId &&
      !(await prisma.category.findUnique({ where: { id: body.categoryId } }))
    ) {
      return jsonError("The linked category no longer exists.", 400);
    }

    const slide = await prisma.heroSlide.update({
      where: { id },
      data: body,
      include: { category: true },
    });
    return NextResponse.json(toHeroSlideDto(slide));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { id } = await params;
    const existing = await prisma.heroSlide.findUnique({ where: { id } });
    if (!existing) return jsonError("Slide not found.", 404);
    await prisma.heroSlide.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
