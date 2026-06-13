import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { categoryBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { toCategoryDto } from "@/lib/serializers";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json(categories.map(toCategoryDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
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
