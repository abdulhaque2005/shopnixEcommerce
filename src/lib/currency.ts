import { LOCALES, type Locale } from "@/lib/i18n";

export function formatInrFromUsd(amountInUsd: number, usdToInrRate: number, locale: Locale) {
  return new Intl.NumberFormat(LOCALES[locale].tag, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInUsd * usdToInrRate);
}
