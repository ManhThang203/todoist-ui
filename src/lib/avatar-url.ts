/** Ghép origin API (không có /api) với path /uploads/... */
export function resolveAvatarSrc(avatar: string | null | undefined): string | undefined {
  if (!avatar?.trim()) return undefined;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  const raw = import.meta.env.VITE_API_URL ?? "";
  const origin = raw.replace(/\/api\/?$/, "") || (typeof window !== "undefined" ? window.location.origin : "");
  if (!origin) return avatar.startsWith("/") ? avatar : `/${avatar}`;
  const path = avatar.startsWith("/") ? avatar : `/${avatar}`;
  return `${origin}${path}`;
}
