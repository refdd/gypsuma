import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { orderBodySchema } from "@/lib/api-schemas";
import { isValidPromo } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/mailer";
import {
  orderConfirmationHtml,
  orderConfirmationSubject,
} from "@/lib/email/order-confirmation";
import {
  ownerNotificationHtml,
  ownerNotificationSubject,
} from "@/lib/email/owner-notification";
import { deliveryFor } from "@/lib/settings";
import { getSettings } from "@/lib/settings-server";
import { ORDER_INCLUDE, toOrderDto } from "@/lib/serializers";
import { normalizeEgyptPhone } from "@/lib/phone";
import { generateOrderNo } from "@/lib/utils";

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: ORDER_INCLUDE,
    });
    return NextResponse.json(orders.map(toOrderDto));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = orderBodySchema.parse(await request.json());
    const settings = await getSettings();
    if (!settings.delivery.enabled) {
      return jsonError("Delivery is paused right now. Please try again later.", 409);
    }

    // Prices and totals are computed server-side from the catalog.
    const products = await prisma.product.findMany({
      where: {
        slug: { in: body.items.map((item) => item.productSlug) },
        isActive: true,
      },
      include: { variants: true },
    });
    // Unknown or deactivated products can't be ordered.
    if (body.items.some((item) => !products.some((p) => p.slug === item.productSlug))) {
      return jsonError(
        "Some items in your cart are no longer available. Please remove them and try again.",
        409,
      );
    }
    // Products with sizes must name one of their current sizes; the price
    // always comes from that size, never from the client.
    const resolved = body.items.map((item) => {
      const product = products.find((p) => p.slug === item.productSlug)!;
      if (product.variants.length === 0) return { item, product, variant: null };
      const variant = product.variants.find((v) => v.id === item.variantId);
      return variant ? { item, product, variant } : null;
    });
    if (resolved.some((line) => line === null)) {
      return jsonError(
        "A size in your cart is no longer available. Please pick the size again and retry.",
        409,
      );
    }
    const items = resolved.map((line) => {
      const { item, product, variant } = line!;
      return {
        // OrderItem keeps the DB relation; the slug is only the public handle.
        productId: product.id,
        variantId: variant?.id ?? null,
        name: product.nameEn,
        variantLabel: variant?.labelEn ?? "",
        price: variant?.price ?? product.price,
        qty: item.qty,
        note: item.note,
      };
    });
    if (items.length === 0) return jsonError("The cart is empty.", 400);

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = isValidPromo(body.promoCode)
      ? Math.round(subtotal * 0.1)
      : 0;
    const delivery = deliveryFor(subtotal - discount, settings);

    const normalizedPhone = normalizeEgyptPhone(body.customer.phone);
    if (!normalizedPhone) {
      return jsonError("Enter a valid Egyptian mobile number.", 400);
    }

    const { name, email, city, address } = body.customer;
    const location = body.location
      ? {
          locationLat: body.location.lat,
          locationLng: body.location.lng,
          locationLabel: body.location.label,
        }
      : null;

    const order = await prisma.$transaction(async (tx) => {
      // One customer per phone number; each order refreshes their details,
      // keeping an earlier email or pinned location when this order omits it.
      const customer = await tx.customer.upsert({
        where: { phone: normalizedPhone },
        create: { phone: normalizedPhone, name, email, city, address, ...location },
        update: {
          name,
          city,
          address,
          ...(email ? { email } : {}),
          ...location,
        },
      });

      return tx.order.create({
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
          customer: { connect: { id: customer.id } },
          items: { create: items },
        },
        include: ORDER_INCLUDE,
      });
    });

    const dto = toOrderDto(order);

    // Emails never block or fail the order.
    // Owner alert on every order, to ORDER_NOTIFY_EMAIL.
    const ownerEmail = process.env.ORDER_NOTIFY_EMAIL;
    if (ownerEmail) {
      sendEmail({
        to: ownerEmail,
        subject: ownerNotificationSubject(dto),
        html: ownerNotificationHtml(dto),
      }).catch((error) => console.error("Owner order email failed:", error));
    }

    // Customer confirmation only when they gave an email.
    if (dto.customer.email) {
      sendEmail({
        to: dto.customer.email,
        subject: orderConfirmationSubject(dto, body.lang),
        html: orderConfirmationHtml(dto, body.lang, settings.contact),
      }).catch((error) => console.error("Order email failed:", error));
    }

    return NextResponse.json(dto, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
