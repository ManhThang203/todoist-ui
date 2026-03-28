/** Slug ASCII cho URL, hỗ trợ tiếng Việt (không dấu). */
export function slugify(text: string): string {
  const s = text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "project";
}

/** Slug duy nhất trong tập đã có (không trùng). */
export function uniqueProjectSlug(base: string, used: Set<string>): string {
  const normalized = base || "project";
  let candidate = normalized;
  let n = 2;
  while (used.has(candidate)) {
    candidate = `${normalized}-${n}`;
    n += 1;
  }
  return candidate;
}
