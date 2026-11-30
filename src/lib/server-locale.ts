import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";

const LOCALE_COOKIE = "shopnix-locale";

export async function getRequestLocale() {
  const locale = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}
