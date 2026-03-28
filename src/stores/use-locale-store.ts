import { create } from "zustand";
import { persist } from "zustand/middleware";

import { defaultLocale, type Locale } from "@/config/locales";

export { type Locale };

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: defaultLocale,
      setLocale: (locale) => set({ locale }),
    }),
    { name: "todoist-ui-locale" }
  )
);
