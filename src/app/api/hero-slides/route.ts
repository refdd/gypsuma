import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { heroSlideBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { HERO_SLIDE_ORDER, toHeroSlideDto } from "@/lib/serializers";

/** Active slides for the storefront; `?scope=admin` lists hidden ones too. */
export async function GET(request: Request) {
  try {
    const wantsAll =
      new URL(request.url).searchParams.get("scope") === "admin";
    if (wantsAll && !(await getAdminSession())) {
      return jsonError("Unauthorized.", 401);
    }
    const slides = await prisma.heroSlide.findMany({
      where: wantsAll ? undefined : { isActive: true },
      orderBy: HERO_SLIDE_ORDER,
      include: { category: true },
    });
    return NextResponse.json(slides.map(toHeroSlideDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const body = heroSlideBodySchema.parse(await request.json());
    if (
      body.categoryId &&
      !(await prisma.category.findUnique({ where: { id: body.categoryId } }))
    ) {
      return jsonError("The linked category no longer exists.", 400);
    }
    const slide = await prisma.heroSlide.create({
      data: body,
      include: { category: true },
    });
    return NextResponse.json(toHeroSlideDto(slide), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
