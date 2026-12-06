import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { postBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidatePostPages } from "@/lib/revalidate";
import {
  POST_SUMMARY_SELECT,
  toPostDto,
  toPostSummaryDto,
} from "@/lib/serializers";
import { stripHtml } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    // Storefront lists ask for `?view=summary` to skip the post bodies.
    if (new URL(request.url).searchParams.get("view") === "summary") {
      const rows = await prisma.post.findMany({
        orderBy: { createdAt: "asc" },
        select: POST_SUMMARY_SELECT,
      });
      return NextResponse.json(rows.map(toPostSummaryDto));
    }
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(posts.map(toPostDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const body = postBodySchema.parse(await request.json());

    const clash = await prisma.post.findUnique({
      where: { slug: body.slug },
      select: { id: true },
    });
    if (clash) return jsonError("This slug is already in use. Pick another one.", 409);

    const parasAr = body.parasAr.length > 0 ? body.parasAr : body.parasEn;
    const post = await prisma.post.create({
      data: {
        ...body,
        parasAr,
        excerptEn: stripHtml(body.parasEn.join(" ")).slice(0, 110),
        excerptAr: stripHtml(parasAr.join(" ")).slice(0, 110),
        builtin: false,
      },
    });
    revalidatePostPages();
    return NextResponse.json(toPostDto(post), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
