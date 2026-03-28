import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { resolveAvatarSrc } from "@/lib/avatar-url";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";

const COMMON_TZ = [
  "Asia/Ho_Chi_Minh",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "UTC",
  "Europe/London",
  "America/New_York",
];

const usernameRegex = /^[a-zA-Z0-9_]{3,32}$/;

/** Viền input/select đủ cao để dễ hover và bấm. */
const fieldClass =
  "min-h-11 border-2 px-4 py-3 text-base md:h-11 md:min-h-11 md:text-sm";

type FormValues = {
  username: string;
  timezone: string;
};

export function SettingsPage() {
  const user = useAppStore((s) => s.user);
  const updateUser = useAppStore((s) => s.updateUser);
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const schema = useMemo(
    () =>
      z.object({
        username: z.string().regex(usernameRegex, t("register.usernameInvalid")),
        timezone: z.string().min(2),
      }),
    [t]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: user?.username ?? "",
      timezone: user?.timezone ?? "UTC",
    },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({ username: user.username, timezone: user.timezone });
  }, [user, form]);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [user?.avatar]);

  const avatarSrc = resolveAvatarSrc(user?.avatar ?? null);

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await updateUser({
        username: values.username.trim(),
        timezone: values.timezone,
      });
      toast.success(t("settings.savedSuccess"));
    } catch (e) {
      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  }

  async function onAvatarPicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    setAvatarBusy(true);
    try {
      const values = form.getValues();
      await updateUser(
        { username: values.username.trim(), timezone: values.timezone },
        { avatarFile: file }
      );
      toast.success(t("settings.avatarUpdated"));
    } catch (err) {
      toast.error(getApiErrorMessage(err, t("common.errorGeneric")));
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onRemoveAvatar() {
    if (!user?.avatar) return;
    setAvatarBusy(true);
    try {
      await updateUser({ avatar: null });
      toast.success(t("settings.avatarRemoved"));
    } catch (e) {
      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
    } finally {
      setAvatarBusy(false);
    }
  }

  if (!user) {
    return null;
  }

  const showAvatar = Boolean(avatarSrc) && !avatarLoadError;
  const initials =
    user.username.length >= 2
      ? user.username.slice(0, 2).toUpperCase()
      : user.username.length === 1
        ? user.username.toUpperCase()
        : (user.email.slice(0, 2) || "?").toUpperCase();

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div
              className={cn(
                "relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted/50"
              )}
            >
              {showAvatar ? (
                <img
                  src={avatarSrc}
                  alt=""
                  className="h-full w-full object-cover"
                  onError={() => setAvatarLoadError(true)}
                />
              ) : (
                <span className="text-2xl font-semibold text-muted-foreground">{initials}</span>
              )}
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto">
              <p className="text-sm font-medium">{t("settings.avatarLabel")}</p>
              <p className="text-xs text-muted-foreground">{t("settings.avatarHint")}</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={onAvatarPicked}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={avatarBusy}
                  onClick={() => fileRef.current?.click()}
                >
                  {t("settings.chooseAvatar")}
                </Button>
                {user.avatar ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={avatarBusy}
                    onClick={onRemoveAvatar}
                  >
                    {t("settings.removeAvatar")}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.usernameLabel")}</FormLabel>
                    <FormControl>
                      <Input {...field} autoComplete="username" className={fieldClass} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>{t("settings.emailLabel")}</FormLabel>
                <FormControl>
                  <Input
                    readOnly
                    value={user.email}
                    tabIndex={-1}
                    className={cn(fieldClass, "cursor-default bg-muted/40 text-foreground")}
                    aria-readonly
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">{t("settings.emailReadonlyHint")}</p>
              </FormItem>
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.timezoneLabel")}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className={fieldClass}>
                          <SelectValue placeholder={t("settings.timezonePlaceholder")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMMON_TZ.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={submitting}>
                {t("settings.save")}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
