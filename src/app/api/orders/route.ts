import { NextResponse } from "next/server";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { orderBodySchema } from "@/lib/api-schemas";
import { isValidPromo } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/mailer";
import {
  orderConfirmationHtml,
  orderConfirmationSubject,
} from "@/lib/email/order-confirmation";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from "@/lib/i18n";
import { toOrderDto } from "@/lib/serializers";
import { normalizeEgyptPhone } from "@/lib/phone";
import { generateOrderNo } from "@/lib/utils";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
    return NextResponse.json(orders.map(toOrderDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = orderBodySchema.parse(await request.json());

    // Prices and totals are computed server-side from the catalog.
    const products = await prisma.product.findMany({
      where: { slug: { in: body.items.map((item) => item.productSlug) } },
    });
    const items = body.items.map((item) => {
      const product = products.find((p) => p.slug === item.productSlug);
      if (!product) throw new Error(`Unknown product ${item.productSlug}`);
      return {
        // OrderItem keeps the DB relation; the slug is only the public handle.
        productId: product.id,
        name: product.nameEn,
        price: product.price,
        qty: item.qty,
        note: item.note,
      };
    });
    if (items.length === 0) return jsonError("The cart is empty.", 400);

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = isValidPromo(body.promoCode)
      ? Math.round(subtotal * 0.1)
      : 0;
    const delivery =
      subtotal - discount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    const normalizedPhone = normalizeEgyptPhone(body.customer.phone);
    if (!normalizedPhone) {
      return jsonError("Enter a valid Egyptian mobile number.", 400);
    }

    const order = await prisma.order.create({
      data: {
        no: generateOrderNo(),
        payment: body.payment,
        subtotal,
        discount,
        delivery,
        total: subtotal - discount + delivery,
        ...body.customer,
        phone: normalizedPhone,
        locationLat: body.location?.lat ?? null,
        locationLng: body.location?.lng ?? null,
        locationLabel: body.location?.label ?? "",
        items: { create: items },
      },
      include: { items: true },
    });

    const dto = toOrderDto(order);

    // Optional email confirmation — never blocks or fails the order.
    if (dto.customer.email) {
      sendEmail({
        to: dto.customer.email,
        subject: orderConfirmationSubject(dto, body.lang),
        html: orderConfirmationHtml(dto, body.lang),
      }).catch((error) => console.error("Order email failed:", error));
    }

    return NextResponse.json(dto, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
