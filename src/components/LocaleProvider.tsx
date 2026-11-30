"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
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
  return (
    <LocaleContext.Provider value={{ locale: initialLocale, usdToInrRate }}>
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
