import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  handleApiError,
  jsonError,
} from "@/lib/api-helpers";
import { productBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { splitProductBody, syncVariants } from "@/lib/product-write";
import { revalidateProductPages } from "@/lib/revalidate";
import { PRODUCT_INCLUDE, toProductDto } from "@/lib/serializers";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { slug } = await params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: PRODUCT_INCLUDE,
    });
    // Inactive products exist only for the admin.
    if (!product || (!product.isActive && !(await getAdminSession()))) {
      return jsonError("Product not found.", 404);
    }
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

const statusBodySchema = z.object({ isActive: z.boolean() });

/** Show / hide a product on the storefront (admin table switch). */
export async function PATCH(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { slug } = await params;
    const { isActive } = statusBodySchema.parse(await request.json());
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return jsonError("Product not found.", 404);

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: { isActive },
      include: PRODUCT_INCLUDE,
    });
    revalidateProductPages();
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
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

    const { product: data, variants } = splitProductBody(body);
    const product = await prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id: existing.id }, data });
      await syncVariants(tx, existing.id, variants);
      return tx.product.findUniqueOrThrow({
        where: { id: existing.id },
        include: PRODUCT_INCLUDE,
      });
    });
    revalidateProductPages();
    return NextResponse.json(toProductDto(product));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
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
