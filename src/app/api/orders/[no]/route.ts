import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { orderStatusBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { toOrderDto } from "@/lib/serializers";

type Context = { params: Promise<{ no: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { no } = await params;
    const order = await prisma.order.findUnique({
      where: { no },
      include: { items: true },
    });
    if (!order) return jsonError("Order not found.", 404);
    return NextResponse.json(toOrderDto(order));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { no } = await params;
    const { status } = orderStatusBodySchema.parse(await request.json());
    const order = await prisma.order.update({
      where: { no },
      data: { status },
      include: { items: true },
    });
    return NextResponse.json(toOrderDto(order));
  } catch (error) {
    return handleApiError(error);
  }
}
