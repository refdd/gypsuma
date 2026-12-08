import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { categoryBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { CATEGORY_ORDER, toCategoryDto } from "@/lib/serializers";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: CATEGORY_ORDER,
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json(categories.map(toCategoryDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const body = categoryBodySchema.parse(await request.json());
    const category = await prisma.category.create({
      data: { ...body, builtin: false },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json(toCategoryDto(category), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
