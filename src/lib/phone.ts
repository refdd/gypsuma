import { z } from "zod";

/** Egyptian mobile: 01[0|1|2|5] + 8 digits (local) or +20 / 20 prefix. */
const EGYPT_MOBILE_LOCAL = /^01[0125]\d{8}$/;

export function normalizeEgyptPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  if (EGYPT_MOBILE_LOCAL.test(digits)) return digits;
  if (/^201[0125]\d{8}$/.test(digits)) return `0${digits.slice(2)}`;
  if (/^1[0125]\d{8}$/.test(digits)) return `0${digits}`;

  return null;
}

export function isValidEgyptPhone(input: string): boolean {
  return normalizeEgyptPhone(input) !== null;
}

/** WhatsApp expects country code without +, e.g. 201012345678. */
export function toWhatsAppPhone(input: string): string | null {
  const local = normalizeEgyptPhone(input);
  if (!local) return null;
  return `20${local.slice(1)}`;
}

export function formatEgyptPhoneDisplay(input: string): string {
  const local = normalizeEgyptPhone(input);
  if (!local) return input.trim();
  return `${local.slice(0, 3)} ${local.slice(3, 7)} ${local.slice(7)}`;
}

export function egyptPhoneField(requiredMessage: string, invalidMessage: string) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .refine(isValidEgyptPhone, { message: invalidMessage });
}
