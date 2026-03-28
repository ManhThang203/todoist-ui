import { ChevronDown, Languages, LogOut, Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { resolveAvatarSrc } from "@/lib/avatar-url";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import type { Locale } from "@/stores/use-locale-store";
import { useLocaleStore } from "@/stores/use-locale-store";

function initialsFromEmail(email: string): string {
  const local = email.split("@")[0] ?? email;
  const cleaned = local.replace(/[^a-zA-Z0-9]/g, "");
  if (cleaned.length >= 2) return cleaned.slice(0, 2).toUpperCase();
  if (local.length >= 2) return local.slice(0, 2).toUpperCase();
  return (local.slice(0, 1) || "?").toUpperCase();
}

function initialsFromUser(username: string | undefined, email: string): string {
  const u = username?.trim();
  if (u && u.length >= 2) return u.slice(0, 2).toUpperCase();
  if (u && u.length === 1) return u.toUpperCase();
  return initialsFromEmail(email);
}

const LANGS: { value: Locale; label: string }[] = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
];

export function HeaderUserMenu() {
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const email = user?.email ?? "";
  const username = (user?.username ?? "").trim();
  const displayName = username || email;
  const avatarUrl = resolveAvatarSrc(user?.avatar ?? null);
  const logout = useAppStore((s) => s.logout);
  const { t } = useI18n();
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [user?.avatar]);

  const initials = useMemo(() => initialsFromUser(username || undefined, email), [username, email]);

  const themeRadioValue = useMemo(() => {
    if (!mounted) return "light";
    const effective = theme === "system" ? resolvedTheme : theme;
    return effective === "dark" ? "dark" : "light";
  }, [mounted, theme, resolvedTheme]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const showAvatar = Boolean(avatarUrl) && !avatarLoadError;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn("h-9 gap-1.5 rounded-full pl-1 pr-2 hover:bg-muted/80")}
          aria-label={t("header.userMenuAria")}
        >
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {showAvatar ? (
              <img
                src={avatarUrl}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setAvatarLoadError(true)}
              />
            ) : (
              initials
            )}
          </span>
          <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex max-w-[13rem] flex-col gap-0.5">
            <span className="truncate text-sm font-medium leading-tight" title={displayName}>
              {displayName}
            </span>
            {username ? (
              <span className="truncate text-xs text-muted-foreground" title={email}>
                {email}
              </span>
            ) : null}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Palette className="mr-2 h-4 w-4" />
            <span>{t("header.themeSubmenu")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuRadioGroup
              value={themeRadioValue}
              onValueChange={(v) => setTheme(v)}
            >
              <DropdownMenuRadioItem value="light">{t("common.themeLight")}</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">{t("common.themeDark")}</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Languages className="mr-2 h-4 w-4" />
            <span>{t("header.languageSubmenu")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
              {LANGS.map((item) => (
                <DropdownMenuRadioItem key={item.value} value={item.value}>
                  {item.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2 text-destructive focus:text-destructive" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          {t("auth.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
