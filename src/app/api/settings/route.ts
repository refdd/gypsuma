import { NextResponse } from "next/server";
import { getAdminSession, handleApiError, jsonError } from "@/lib/api-helpers";
import { settingsBodySchema } from "@/lib/api-schemas";
import { prisma } from "@/lib/db";
import { revalidateAllPages } from "@/lib/revalidate";
import { toSettingsRow } from "@/lib/settings";
import { getSettings, SETTINGS_ID, toSettingsDto } from "@/lib/settings-server";

/** Public: the storefront reads contact, delivery and language settings. */
export async function GET() {
  try {
    return NextResponse.json(await getSettings());
  } catch (error) {
    return handleApiError(error);
  }
}

/** Admin only: replace the settings row. */
export async function PUT(request: Request) {
  try {
    if (!(await getAdminSession())) {
      return jsonError("Sign in to the admin panel to change settings.", 401);
    }
    const body = settingsBodySchema.parse(await request.json());
    const data = toSettingsRow(body);
    const row = await prisma.storeSettings.upsert({
      where: { id: SETTINGS_ID },
      update: data,
      create: { id: SETTINGS_ID, ...data },
    });
    revalidateAllPages();
    return NextResponse.json(toSettingsDto(row));
  } catch (error) {
    return handleApiError(error);
  }
}
