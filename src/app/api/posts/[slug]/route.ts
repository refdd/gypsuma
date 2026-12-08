import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { postBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidatePostPages } from "@/lib/revalidate";
import { toPostDto } from "@/lib/serializers";
import { stripHtml } from "@/lib/utils";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { slug } = await params;
    const post = await prisma.post.findUnique({ where: { slug } });
    if (!post) return jsonError("Post not found.", 404);
    return NextResponse.json(toPostDto(post));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { slug } = await params;
    const existing = await prisma.post.findUnique({ where: { slug } });
    if (!existing) return jsonError("Post not found.", 404);

    const body = postBodySchema.parse(await request.json());

    // The slug may be renamed — make sure the new one is free.
    if (body.slug !== existing.slug) {
      const clash = await prisma.post.findUnique({
        where: { slug: body.slug },
        select: { id: true },
      });
      if (clash) return jsonError("This slug is already in use. Pick another one.", 409);
    }

    const parasAr = body.parasAr.length > 0 ? body.parasAr : body.parasEn;
    const post = await prisma.post.update({
      where: { id: existing.id },
      data: {
        ...body,
        parasAr,
        excerptEn: stripHtml(body.parasEn.join(" ")).slice(0, 110),
        excerptAr: stripHtml(parasAr.join(" ")).slice(0, 110),
        // Editing a seeded post takes ownership so a re-seed won't overwrite it.
        builtin: false,
      },
    });
    revalidatePostPages();
    return NextResponse.json(toPostDto(post));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { slug } = await params;
    const existing = await prisma.post.findUnique({ where: { slug } });
    if (!existing) return jsonError("Post not found.", 404);

    await prisma.post.delete({ where: { id: existing.id } });
    revalidatePostPages();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
