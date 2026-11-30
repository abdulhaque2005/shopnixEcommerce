export const LOCALES = {
  en: { name: "English", tag: "en-IN" },
} as const;

export type Locale = keyof typeof LOCALES;

export const DEFAULT_LOCALE: Locale = "en";

export function translate(_locale: Locale, text: string) {
  return text;
}
