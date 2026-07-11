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

/** Rich-text fields store HTML; use this for plain-text contexts (SEO, meta). */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when a stored string contains HTML markup (vs legacy plain text). */
export function looksLikeHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

/** Rebuild editor HTML from stored paragraphs, wrapping legacy plain text. */
export function parasToHtml(paras: string[]): string {
  return paras
    .map((para) => (looksLikeHtml(para) ? para : `<p>${para}</p>`))
    .join("");
}
