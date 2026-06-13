import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Lang } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number, lang: Lang): string {
  const amount = Number(value || 0).toLocaleString("en-US");
  return lang === "en" ? `${amount} EGP` : `${amount} ج.م`;
}

export function generateId(prefix: string): string {
  return `${prefix}${Date.now()}`;
}

export function generateOrderNo(): string {
  return `KD-${Date.now().toString().slice(-6)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function todayLabel(options: Intl.DateTimeFormatOptions): string {
  return new Date().toLocaleDateString(
    options.weekday ? "en-GB" : "en-US",
    options,
  );
}
