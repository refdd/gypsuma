import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { orderStatusBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { ORDER_INCLUDE, toOrderDto } from "@/lib/serializers";

type Context = { params: Promise<{ no: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { no } = await params;
    const order = await prisma.order.findUnique({
      where: { no },
      include: ORDER_INCLUDE,
    });
    if (!order) return jsonError("Order not found.", 404);
    return NextResponse.json(toOrderDto(order));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const { no } = await params;
    const { status } = orderStatusBodySchema.parse(await request.json());
    const order = await prisma.order.update({
      where: { no },
      data: { status },
      include: ORDER_INCLUDE,
    });
    return NextResponse.json(toOrderDto(order));
  } catch (error) {
    return handleApiError(error);
  }
}
