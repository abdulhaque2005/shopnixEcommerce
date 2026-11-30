"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  usdToInrRate: number | null;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export default function LocaleProvider({
  initialLocale,
  usdToInrRate,
  children,
}: {
  initialLocale: Locale;
  usdToInrRate: number | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState(initialLocale);

  const setLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return;

      setLocaleState(nextLocale);
      document.cookie = `shopnix-locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
    [locale, router],
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, usdToInrRate }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocaleSettings() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("LocaleProvider is missing from the application tree.");
  }
  return context;
}
