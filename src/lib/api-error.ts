import { isAxiosError } from "axios";

/** Lấy message tiếng Việt từ body lỗi API `{ message?: string }`. */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const msg = err.response?.data as { message?: string } | undefined;
    if (msg?.message && typeof msg.message === "string") return msg.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
