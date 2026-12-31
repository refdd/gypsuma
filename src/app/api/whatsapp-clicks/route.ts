import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { whatsappClickBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings-server";
import type { WhatsappClickStats } from "@/lib/types";

/** Admin only: how many shoppers clicked "Order on WhatsApp". */
export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Unauthorized.", 401);
    const [product, cart, visitors] = await Promise.all([
      prisma.whatsappOrderClick.count({ where: { source: "product" } }),
      prisma.whatsappOrderClick.count({ where: { source: "cart" } }),
      prisma.whatsappOrderClick.groupBy({ by: ["visitorId"] }),
    ]);
    const stats: WhatsappClickStats = {
      total: product + cart,
      shoppers: visitors.length,
      bySource: { product, cart },
    };
    return NextResponse.json(stats);
  } catch (error) {
    return handleApiError(error);
  }
}

/** Public: records one click while WhatsApp ordering is switched on. */
export async function POST(request: Request) {
  try {
    const data = whatsappClickBodySchema.parse(await request.json());
    if (!(await getSettings()).ordering.whatsapp) {
      return jsonError("WhatsApp ordering is off.", 409);
    }
    await prisma.whatsappOrderClick.create({ data });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
