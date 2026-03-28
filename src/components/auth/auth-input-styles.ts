import { cn } from "@/lib/utils";

/** Viền focus đậm (đen/light), viền đỏ chỉ khi lỗi — dùng trên trang đăng nhập/đăng ký. */
export function authInputClassName(hasError: boolean): string {
  return cn(
    "border-2 bg-background transition-colors focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
    hasError
      ? "border-destructive focus-visible:border-destructive"
      : "border-input focus-visible:border-foreground dark:focus-visible:border-foreground"
  );
}
