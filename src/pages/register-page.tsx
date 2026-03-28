import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

import { authInputClassName } from "@/components/auth/auth-input-styles";
import { AuthPageChrome } from "@/components/auth/auth-page-chrome";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authCheckAvailability } from "@/api/todoist-api";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useI18n } from "@/hooks/use-i18n";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAppStore } from "@/stores/use-app-store";

const DEBOUNCE_MS = 700;

const usernameRegex = /^[a-zA-Z0-9_]{3,32}$/;

type FormValues = {
  username: string;
  email: string;
  password: string;
  confirm: string;
};

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAppStore((s) => s.register);
  const { t } = useI18n();

  const schema = useMemo(
    () =>
      z
        .object({
          username: z.string().regex(usernameRegex, t("register.usernameInvalid")),
          email: z.string().email(t("register.emailInvalid")),
          password: z.string().min(8, t("register.passwordMin")),
          confirm: z.string(),
        })
        .refine((data) => data.password === data.confirm, {
          message: t("register.passwordMismatch"),
          path: ["confirm"],
        }),
    [t]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", email: "", password: "", confirm: "" },
  });
  const [submitting, setSubmitting] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const [usernameTaken, setUsernameTaken] = useState(false);

  const email = form.watch("email");
  const username = form.watch("username");
  const debouncedEmail = useDebouncedValue(email, DEBOUNCE_MS);
  const debouncedUsername = useDebouncedValue(username, DEBOUNCE_MS);

  useEffect(() => {
    const e = debouncedEmail.trim();
    if (!e) {
      setEmailTaken(false);
      return;
    }
    if (!z.string().email().safeParse(e).success) {
      setEmailTaken(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { available } = await authCheckAvailability({ email: e });
        if (cancelled) return;
        setEmailTaken(!available);
      } catch {
        if (cancelled) return;
        setEmailTaken(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debouncedEmail]);

  useEffect(() => {
    const u = debouncedUsername.trim();
    if (!u) {
      setUsernameTaken(false);
      return;
    }
    if (!usernameRegex.test(u)) {
      setUsernameTaken(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { available } = await authCheckAvailability({ username: u });
        if (cancelled) return;
        setUsernameTaken(!available);
      } catch {
        if (cancelled) return;
        setUsernameTaken(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debouncedUsername]);

  async function onSubmit(values: FormValues) {
    if (emailTaken || usernameTaken) {
      toast.error(t("common.errorGeneric"));
      return;
    }
    setSubmitting(true);
    try {
      await register(values.username.trim(), values.email.trim(), values.password);
      toast.success(t("common.toastRegisterSuccess"));
      navigate("/", { replace: true });
    } catch (e) {
      toast.error(getApiErrorMessage(e, t("common.errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPageChrome>
      <Card className="w-full border-border/80 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold tracking-tight">{t("register.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("register.username")}</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="username"
                        {...field}
                        className={authInputClassName(!!fieldState.error || usernameTaken)}
                      />
                    </FormControl>
                    <FormMessage />
                    {usernameTaken && !fieldState.error && (
                      <p className="text-sm font-medium text-destructive">{t("register.usernameTaken")}</p>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("register.email")}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="email"
                        {...field}
                        className={authInputClassName(!!fieldState.error || emailTaken)}
                      />
                    </FormControl>
                    <FormMessage />
                    {emailTaken && !fieldState.error && (
                      <p className="text-sm font-medium text-destructive">{t("register.emailTaken")}</p>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("register.password")}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        autoComplete="new-password"
                        showPasswordLabel={t("register.showPassword")}
                        hidePasswordLabel={t("register.hidePassword")}
                        {...field}
                        className={authInputClassName(!!fieldState.error)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirm"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>{t("register.confirm")}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        autoComplete="new-password"
                        showPasswordLabel={t("register.showPassword")}
                        hidePasswordLabel={t("register.hidePassword")}
                        {...field}
                        className={authInputClassName(!!fieldState.error)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={submitting || emailTaken || usernameTaken}>
                {t("register.submit")}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </AuthPageChrome>
  );
}
