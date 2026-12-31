import { cache } from "react";
import type { StoreSettings as DbStoreSettings } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { DEFAULT_SETTINGS, toSettingsRow } from "@/lib/settings";
import type { StoreSettings } from "@/lib/types";

export const SETTINGS_ID = "default";

export function toSettingsDto(row: DbStoreSettings): StoreSettings {
  return {
    delivery: {
      enabled: row.deliveryEnabled,
      fee: row.deliveryFee,
      freeEnabled: row.freeDeliveryEnabled,
      freeThreshold: row.freeDeliveryThreshold,
    },
    contact: {
      phone: row.phone,
      whatsapp: row.whatsapp,
      email: row.email,
    },
    ordering: { whatsapp: row.whatsappOrderEnabled },
    social: {
      instagram: row.instagram,
      facebook: row.facebook,
      tiktok: row.tiktok,
    },
    languages: {
      default: row.defaultLang,
      enabled: { en: row.enabledEn, ar: row.enabledAr },
    },
  };
}

/** Flat DB columns for a settings DTO (used by the API and the seed). */
/**
 * The single settings row, created from the defaults on first access.
 * Wrapped in React `cache` so one request reads it at most once.
 */
export const getSettings = cache(async (): Promise<StoreSettings> => {
  const row = await prisma.storeSettings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID, ...toSettingsRow(DEFAULT_SETTINGS) },
  });
  return toSettingsDto(row);
});

/** Like `getSettings`, but never throws — for layouts and metadata. */
export async function getSettingsSafe(): Promise<StoreSettings> {
  try {
    return await getSettings();
  } catch (error) {
    console.error("Settings unavailable, using defaults:", error);
    return DEFAULT_SETTINGS;
  }
}
