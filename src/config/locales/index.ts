import type { Messages } from "./en";
import { messagesEn } from "./en";
import { messagesVi } from "./vi";

export type Locale = "en" | "vi";

export type { Messages };

export const locales: Record<Locale, Messages> = {
  en: messagesEn,
  vi: messagesVi,
};

export const defaultLocale: Locale = "vi";

function getString(obj: unknown, parts: string[]): string | undefined {
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : undefined;
}

/** Đường dẫn dạng `layout.titleToday` hoặc `common.appName`. */
export function translate(locale: Locale, path: string): string {
  const parts = path.split(".").filter(Boolean);
  const s = getString(locales[locale], parts);
  if (s !== undefined) return s;
  const fallback = getString(locales.en, parts);
  return fallback ?? path;
}

/** Thay `{key}` trong chuỗi (ví dụ `{find}`, `{q}`, `{title}`). */
export function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}
