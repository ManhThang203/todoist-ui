import { useCallback, useEffect } from "react";

import { interpolate, translate } from "@/config/locales";
import { useLocaleStore } from "@/stores/use-locale-store";

export function useI18n() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  const t = useCallback(
    (path: string, vars?: Record<string, string>) => {
      const raw = translate(locale, path);
      return vars ? interpolate(raw, vars) : raw;
    },
    [locale]
  );

  useEffect(() => {
    document.documentElement.lang = locale === "vi" ? "vi" : "en";
  }, [locale]);

  return { t, locale, setLocale };
}
